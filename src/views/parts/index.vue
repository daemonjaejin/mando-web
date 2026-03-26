<script setup lang="ts">
/**
 * views/parts/index.vue - 부품 관리 목록 페이지
 *
 * 역할: 부품 목록을 검색/필터링하여 테이블로 표시하는 메인 페이지
 *       PartSearchBar로 조건 입력, TanStack Vue Query로 데이터 페칭
 *
 * 데이터 흐름:
 *   검색 조건 (keyword, unit, active, page, size)
 *     → queryKey ['parts', keyword, page, size] 변경 감지
 *     → useQuery가 자동으로 partsService.getAll() 재호출
 *     → data: PartPageResponse → el-table :data="data?.content" 에 바인딩
 *
 * 상태 관리:
 *   keyword, unit, active - PartSearchBar와 v-model로 양방향 바인딩
 *   page, size            - 페이지네이션 조건 (현재 초기값 고정)
 *   isLoading             - useQuery 로딩 상태 → 테이블 로딩 표시
 *   isError               - useQuery 오류 상태 → 오류 메시지 표시
 */

import {ref, computed} from 'vue'
import { useRouter } from 'vue-router'
import {useQuery, useQueryClient, keepPreviousData} from "@tanstack/vue-query";
import { ElMessage, ElMessageBox } from 'element-plus'
import {partsService} from "@/services/parts.service.ts";
import {Part} from "@/types/parts";
import { useDebounceFn } from '@vueuse/core'

const router = useRouter()

// ── 검색 조건 ────────────────────────────────────────────
// PartSearchBar와 v-model로 연결되어 사용자 입력과 동기화
const keyword = ref('')        // 부품번호 또는 부품명 키워드
const unit = ref('')           // 단위 필터 (EA / KG / M / L, 빈 문자열이면 전체)
const active = ref<boolean | ''>('') // 상태 필터 (true/false/'', ''이면 전체)

/**
 * debouncedKeyword - 디바운스 적용된 키워드
 *
 * keyword는 사용자 입력과 즉시 동기화되지만
 * debouncedKeyword는 입력 후 300ms 동안 추가 입력이 없을 때만 갱신됨
 * → queryKey에 debouncedKeyword를 사용하여 불필요한 API 호출 방지
 *
 * 예) '엔진볼트' 입력 시:
 *   'ㅇ' → 300ms 대기 중...
 *   '엔' → 300ms 대기 중...
 *   '엔진' → 300ms 대기 중...
 *   '엔진볼트' → 300ms 후 → debouncedKeyword = '엔진볼트' → API 호출
 */
const debouncedKeyword = ref('')

/**
 * updateDebouncedKeyword - keyword 변경 시 debouncedKeyword를 300ms 후 갱신
 *
 * @vueuse/core의 useDebounceFn 사용
 * → Vue 프로젝트에서 표준적으로 사용하는 debounce 유틸
 * → element-plus 이미 @vueuse/core를 의존성으로 포함하고 있어 별도 설치 불필요
 */
const updateDebouncedKeyword = useDebounceFn((val: string) => {
  debouncedKeyword.value = val
}, 1000)

/**
 * keyword watch 대신 PartSearchBar의 v-model:keyword와 연동
 * keyword가 바뀔 때마다 debounce 함수 호출
 */
function onKeywordChange(val: string) {
  updateDebouncedKeyword(val)
}

/**
 * queryClient - 쿼리 캐시 직접 제어
 * invalidateQueries로 캐시를 강제 무효화하여 즉시 재호출 트리거
 */
const queryClient = useQueryClient()

/**
 * onSearch - 검색 버튼 클릭
 * debounce 대기 없이 즉시 debouncedKeyword 갱신 후 조회
 * → 사용자가 버튼을 직접 클릭했을 때는 즉시 반영
 */
function onSearch(){
  debouncedKeyword.value = keyword.value
  page.value = 1
  queryClient.invalidateQueries({ queryKey: ['parts'] })
}

/**
 * onReset - 검색 조건 초기화
 *
 * keyword는 PartSearchBar 내부의 BaseSearchBar가 clearable로 관리
 * unit, active는 직접 초기화
 */
function onReset(){
  keyword.value = ''
  debouncedKeyword.value = ''
  unit.value = ''
  active.value = ''
  page.value = 1
  queryClient.invalidateQueries({ queryKey: ['parts'] })
}

// ── 페이지네이션 조건 ────────────────────────────────────
const page = ref(1)   // 현재 페이지 번호
const size = ref(10)  // 페이지당 항목 수

/**
 * useQuery - 부품 목록 데이터 페칭
 *
 * queryKey: ['parts', keyword, page, size]
 *   - 이 배열의 값이 변경될 때마다 queryFn 자동 재실행
 *   - keyword 입력 시, page/size 변경 시 자동 재조회
 *
 * queryFn: partsService.getAll() 호출
 *   - 반환값: PartPageResponse { content, totalElements, totalPages, ... }
 *
 * data      → API 응답 데이터 (undefined이면 로딩 중 또는 오류)
 * isLoading → 첫 로딩 중일 때 true
 * isError   → 오류 발생 시 true
 */
const {data, isLoading, isError} = useQuery({
  /**
   * queryKey에 unit, active 추가
   * - keyword만 있었을 때는 단위/상태 필터가 변경되어도 쿼리 재호출 안됨
   * - unit, active를 포함시켜 필터 변경 시에도 자동 재호출
   */
  queryKey: computed(() => [
    'parts',
    debouncedKeyword.value,
    unit.value,
    active.value,
    page.value,
    size.value
  ]),
  queryFn:() => partsService.getAll({
    keyword: debouncedKeyword.value,
    unit: unit.value,
    active: active.value === '' ? undefined : active.value,
    page: page.value,
    size: size.value
  }),
  /**
   * placeholderData: keepPreviousData
   *   - 새 페이지 데이터를 fetching하는 동안 이전 페이지 데이터를 유지
   *   - 덕분에 total이 0으로 초기화되지 않아 el-pagination이 1페이지로 강제 이동하지 않음
   *   - fetching 완료 후 새 데이터로 자연스럽게 교체됨
   */
  placeholderData: keepPreviousData
});

/**
 * onEdit - 수정 버튼 클릭 핸들러
 *
 * 호출 흐름:
 * PartTable 수정 버튼 클릭
 *   → emit('edit', row)
 *   → 이 함수 실행
 *   → /parts/{id}/edit 페이지로 이동
 */
function onEdit(row: Part) {
  router.push(`/parts/${row.id}/edit`)
}

/**
 * onDelete - 삭제 버튼 클릭 핸들러
 *
 * 호출 흐름:
 * PartTable 삭제 버튼 클릭
 *   → emit('delete', row)
 *   → 이 함수 실행
 *   → ElMessageBox.confirm으로 삭제 확인
 *   → 확인 시 partsService.delete(row.id) 호출
 *   → 성공 시 queryClient.invalidateQueries(['parts'])로 목록 갱신
 *   → 취소 시 아무 동작 없음
 */
async function onDelete(row: Part) {
  try {
    // 삭제 확인 다이얼로그
    await ElMessageBox.confirm(
        `'${row.partName}' 부품을 삭제하시겠습니까?`,
        '삭제 확인',
        {
          confirmButtonText: '삭제',
          cancelButtonText: '취소',
          type: 'warning'
        }
    )

    // 확인 클릭 시 삭제 API 호출
    await partsService.delete(row.id)

    ElMessage.success('부품이 삭제되었습니다.')

    // 목록 캐시 무효화 → useQuery 자동 재호출 → 목록 갱신
    await queryClient.invalidateQueries({ queryKey: ['parts'] })

  } catch (e: any) {
    // ElMessageBox 취소 클릭 시 'cancel' 문자열 반환 → 무시
    if (e === 'cancel') return
    ElMessage.error('부품 삭제에 실패했습니다.')
  }
}

</script>

<template>
  <div>
    <!--
      상단 헤더: 페이지 제목 + 등록 버튼
      등록 버튼 클릭 시 /parts/new 페이지로 이동
    -->
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <h2 style="margin: 0;">부품 관리</h2>
      <!--
        등록 버튼
        클릭 시 router.push('/parts/new') → 부품 등록 페이지로 이동
      -->
      <el-button
          type="primary"
          @click="router.push('/parts/new')"
      >
        + 부품 등록
      </el-button>
    </div>
    <!--
      부품 검색바
        v-model:keyword="keyword" - 키워드 양방향 바인딩
        v-model:unit="unit"       - 단위 필터 양방향 바인딩
        v-model:active="active"   - 상태 필터 양방향 바인딩
        @search="onSearch"        - 검색 버튼 클릭 이벤트
        @reset="onReset"          - 초기화 버튼 클릭 이벤트
    -->
    <PartSearchBar
        v-model:keyword="keyword"
        v-model:unit="unit"
        v-model:active="active"
        @update:keyword="onKeywordChange"
        @search="onSearch"
        @reset="onReset"
    />

    <!-- 오류 발생: API 호출 실패 시 표시 -->
    <!-- 에러 상태: useQuery의 isError가 true일 때 표시 -->
    <div v-if="isError">
      데이터를 불러오지 못했습니다.
    </div>

    <!--
      PartTable 속성 설명:

      v-else
        - isError가 false일 때만 렌더링

      :data="data?.content ?? []"
        - useQuery 응답(data)의 content 배열을 PartTable props.data로 전달
        - data가 undefined인 초기 로딩 상태에는 빈 배열([])로 fallback
        - PartTable → BaseTable → el-table :data 로 전달되어 행 렌더링

      :loading="isLoading"
        - useQuery의 isLoading 상태를 PartTable props.loading으로 전달
        - PartTable → BaseTable → el-table v-loading 으로 전달되어 오버레이 표시

      @edit="onEdit"
        - PartTable 내부의 수정 버튼 클릭 시 emit('edit', row) 발생
        - 이 컴포넌트의 onEdit(row) 함수가 호출됨
        - 추후 PartFormDialog(mode: 'edit') 오픈으로 교체 예정

      @delete="onDelete"
        - PartTable 내부의 삭제 버튼 클릭 시 emit('delete', row) 발생
        - 이 컴포넌트의 onDelete(row) 함수가 호출됨
        - 추후 el-message-box confirm → partsService.delete(row.id) 호출로 교체 예정
    -->
    <PartTable
        v-else
        :data="data?.content ?? []"
        :loading="isLoading"
        @edit="onEdit"
        @delete="onDelete"
    />
    <!--
      BasePagination:
      :total          : API 응답의 totalElements (전체 건수), 없으면 0으로 fallback
      v-model:page    : page ref와 양방향 바인딩
                        → 페이지 변경 시 page.value 자동 갱신
                        → queryKey에 page가 포함되어 있어 useQuery 자동 재호출
      v-model:size    : size ref와 양방향 바인딩
                        → 사이즈 변경 시 size.value 자동 갱신 + page 1로 초기화
                        → queryKey에 size가 포함되어 있어 useQuery 자동 재호출
    -->
    <BasePagination
        :total="data?.totalElements ?? 0"
        v-model:page="page"
        v-model:size="size"
    />
  </div>
</template>
