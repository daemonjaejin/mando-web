<script setup lang="ts">
/**
 * FactorySelectDialog 공장 선택 팝업 컴포넌트
 *
 * 역할: 부품 등록/수정 폼에서 공장을 선택할 때 사용하는 팝업
 *       공장 목록을 테이블로 표시하고 행 클릭 시 선택된 공장을 부모로 전달
 *
 * 데이터 흐름:
 * 부모(PartForm)
 *   → v-model="dialogVisible"  → visible → BaseDialog v-model
 *   ← @select="onFactorySelect" ← emit('select', factory) ← 행 클릭 시
 *
 * 사용 예시:
 * <FactorySelectDialog
 *   v-model="factoryDialogVisible"
 *   @select="onFactorySelect"
 * />
 */
import { useQuery } from '@tanstack/vue-query'
import { factoryService } from '@/services/factory.service'
import type { Factory } from '@/types/factory'

/**
 * defineModel - 다이얼로그 열림/닫힘 상태 양방향 바인딩
 * → BaseDialog v-model에 전달
 * → true: 팝업 열림 / false: 팝업 닫힘
 */
const visible = defineModel<boolean>({ default: false })

/**
 * Emit 정의
 *
 * select : 공장 행 클릭 시 발생
 *          → 부모(PartForm)의 @select 핸들러로 선택된 Factory 전달
 *          → 부모에서 formData.factoryId, factoryName 갱신
 */
const emit = defineEmits<{
  (e: 'select', factory: Factory): void
}>()


/**
 * useQuery - 공장 목록 조회
 *
 * queryKey: ['factories']
 *   - 공장 목록은 자주 변경되지 않으므로 캐시 활용
 *   - staleTime 기본값(0)으로 다이얼로그 열 때마다 최신 데이터 조회
 *
 * data      → ApiResponse<Factory[]>
 * isLoading → 로딩 상태 → 테이블 로딩 오버레이
 */
const { data, isLoading } = useQuery({
  queryKey: ['factories'],
  queryFn: () => factoryService.getAll()
})

/**
 * onSelect - 공장 행 클릭 핸들러
 *
 * 호출 흐름:
 * el-table 행 클릭
 *   → @row-click="onSelect"
 *   → emit('select', factory)
 *   → 부모(PartForm)의 onFactorySelect(factory) 호출
 *   → formData.factoryId 갱신
 *   → visible = false 로 팝업 닫기
 *
 * @param factory - 클릭한 행의 Factory 데이터
 */
function onSelect(factory: Factory) {
  emit('select', factory)
  visible.value = false
}
</script>
<template>
  <!--
    BaseDialog 속성 설명:
    v-model="visible"  - 팝업 열림/닫힘 상태 바인딩
    title              - 팝업 상단 타이틀
    width              - 팝업 너비 (공장 목록은 좁아도 됨)
  -->
  <BaseDialog
      v-model="visible"
      title="공장 선택"
      width="500px"
  >
    <!--
      el-table 속성 설명:
      v-loading="isLoading"    - 로딩 중 오버레이 표시
      :data="data?.data ?? []" - ApiResponse<Factory[]>에서 data 배열 추출
                                 없으면 빈 배열 fallback
      @row-click="onSelect"    - 행 클릭 시 onSelect 호출
                                 → 선택된 공장을 부모로 전달하고 팝업 닫힘
      highlight-current-row    - 현재 선택된 행 하이라이트
      style="cursor: pointer"  - 행에 마우스 커서를 포인터로 변경
                                 → 클릭 가능함을 사용자에게 시각적으로 표시
    -->
    <el-table
        v-loading="isLoading ?? false"
        :data="data ?? []"
        @row-click="onSelect"
        highlight-current-row
        style="cursor: pointer; width: 100%"
    >
      <!-- 공장 코드: F01, F02 등 -->
      <el-table-column prop="code" label="코드" width="80" />

      <!-- 공장명 -->
      <el-table-column prop="name" label="공장명" min-width="120" />

      <!-- 공장 주소 -->
      <el-table-column prop="address" label="주소" min-width="150" />

    </el-table>
  </BaseDialog>
</template>