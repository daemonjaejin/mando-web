<script setup lang="ts">
/**
 * BasePagination 공통 페이지네이션 컴포넌트
 *
 * 역할: el-pagination을 래핑한 공통 페이지네이션 틀
 *
 * 데이터 흐름:
 * 부모(index.vue)
 *   → :total="data?.totalElements ?? 0"  → props.total    → el-pagination :total
 *   → v-model:page="page"                → props.page     → el-pagination v-model:current-page
 *   → v-model:size="size"                → props.size     → el-pagination v-model:page-size
 *
 * 핵심 변경점:
 *   기존: @current-change / @size-change 이벤트 핸들러 방식
 *     → el-pagination 내부에서 current-page 변경 시 @current-change가 중복 발생하여
 *        onSizeChange → emit('update:page', 1) → @current-change 재발생 루프 문제
 *   변경: defineModel로 page, size를 직접 양방향 바인딩
 *     → el-pagination v-model:current-page / v-model:page-size 에 직접 연결
 *     → 중간 핸들러 없이 부모의 page, size ref가 직접 갱신됨
 *     → size 변경 시에만 page를 1로 초기화하는 watch 사용
 *
 * 사용 예시:
 * <BasePagination
 *   :total="data?.totalElements ?? 0"
 *   v-model:page="page"
 *   v-model:size="size"
 * />
 */
import { watch } from 'vue'

/**
 * Props 정의
 *
 * total : 전체 데이터 건수
 *         → el-pagination :total 에 바인딩
 *         → el-pagination이 total / size 로 전체 페이지 수 자동 계산
 */
defineProps<{
  total: number
}>()

/**
 * defineModel - page, size 양방향 바인딩
 *
 * page : 현재 페이지 번호 (1부터 시작)
 *        → el-pagination v-model:current-page 에 직접 바인딩
 *        → 페이지 클릭 시 el-pagination이 직접 값을 갱신
 *        → 부모(index.vue)의 page.value 자동 동기화
 *
 * size : 페이지당 표시할 데이터 건수
 *        → el-pagination v-model:page-size 에 직접 바인딩
 *        → 사이즈 변경 시 el-pagination이 직접 값을 갱신
 *        → 부모(index.vue)의 size.value 자동 동기화
 */

const page = defineModel<number>('page', { required: true })
const size = defineModel<number>('size', { required: true })

/**
 * size 변경 감지 → page 1로 초기화
 *
 * 사이즈가 변경되면 현재 페이지가 범위를 초과할 수 있으므로 1로 초기화
 * watch를 사용하여 size 변경 시에만 page를 1로 리셋
 *
 * 예) 현재 10페이지(10건/페이지) 상태에서 50건/페이지로 변경하면
 *     전체 페이지 수가 줄어들어 10페이지가 존재하지 않을 수 있음
 */

watch(size, () => page.value = 1)

/**
 * Emit 정의
 *
 * update:page : 페이지 번호 변경 시 발생
 *               → v-model:page 양방향 바인딩을 위한 컨벤션 (update:propName)
 *               → 부모(index.vue)의 page.value 가 자동으로 갱신됨
 *               → page가 바뀌면 queryKey 변경 → useQuery 자동 재호출
 *
 * update:size : 페이지 사이즈 변경 시 발생
 *               → v-model:size 양방향 바인딩을 위한 컨벤션
 *               → 부모(index.vue)의 size.value 가 자동으로 갱신됨
 *               → size가 바뀌면 queryKey 변경 → useQuery 자동 재호출
 *               → size 변경 시 page를 1로 초기화하는 것을 권장
 */

</script>
<template>
  <!--
    el-pagination 속성 설명:

    :total="total"
      - props.total을 바인딩
      - 전체 데이터 건수, el-pagination이 total / page-size로 페이지 수 자동 계산

    v-model:current-page="page"
      - defineModel page와 직접 양방향 바인딩
      - 페이지 클릭 시 el-pagination이 page 값을 직접 갱신
      - @current-change 이벤트 없이 중복 발생 문제 해결

    v-model:page-size="size"
      - defineModel size와 직접 양방향 바인딩
      - 사이즈 드롭다운 변경 시 el-pagination이 size 값을 직접 갱신
      - size 변경은 watch(size)가 감지하여 page를 1로 초기화

    :page-sizes="[10, 20, 50, 100]"
      - 사이즈 드롭다운에 표시할 선택지 목록

    layout="total, sizes, prev, pager, next"
      - total  : 전체 건수 텍스트 표시 (예: "총 195건")
      - sizes  : 페이지 사이즈 드롭다운
      - prev   : 이전 페이지 버튼
      - pager  : 페이지 번호 버튼 목록
      - next   : 다음 페이지 버튼

    background
      - boolean 속성 (값 없이 선언하면 true)
      - 현재 페이지 번호 버튼에 배경색 표시
  -->
  <el-pagination
    :total="total"
    v-model:current-page="page"
    v-model:page-size="size"
    :page-sizes="[10, 20, 50, 100]"
    layout="total, sizes, prev, pager, next"
    background
  />
</template>