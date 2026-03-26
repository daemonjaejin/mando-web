<script setup lang="ts">
/**
 * views/parts/new/index.vue - 부품 등록 페이지
 *
 * 역할: 새로운 부품을 등록하는 페이지
 *       PartForm으로 입력받고 partsService.create() 호출
 *
 * 데이터 흐름:
 * 사용자 입력
 *   → PartForm v-model="formData"
 *   → 저장 버튼 클릭 → onSubmit()
 *   → formRef.value.validate() 유효성 검사
 *   → partsService.create(formData) API 호출
 *   → 성공 시 ElMessage.success + /parts 로 이동
 *   → 실패 시 ElMessage.error 표시
 *
 * 라우트:
 *   /parts/new → 이 페이지
 *   등록 완료 후 → /parts 로 이동
 */
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { partsService } from '@/services/parts.service'
import type { PartForm } from '@/types/parts'

const router = useRouter()

/**
 * formRef - PartForm 컴포넌트 인스턴스 참조
 * → formRef.value.validate() 로 유효성 검사 실행
 * → defineExpose로 노출된 validate() 메서드 호출
 */
const formRef = ref()

/**
 * formData - 등록 폼 데이터
 * → PartForm v-model로 양방향 바인딩
 * → 초기값: 빈 문자열 / 0으로 초기화
 * → 저장 버튼 클릭 시 partsService.create()에 전달
 */
const formData = ref<PartForm>({
  partNo: '',
  partName: '',
  unit: 'EA',
  safetyStock: 0,
  maxStock: 0,
  factoryId: 0
})

/**
 * isSubmitting - 저장 버튼 로딩 상태
 * → true: API 호출 중 (버튼 비활성화 + 스피너 표시)
 * → 중복 클릭 방지
 */
const isSubmitting = ref(false)

/**
 * onSubmit - 저장 버튼 클릭 핸들러
 *
 * 처리 흐름:
 * 1. formRef.value.validate() → 유효성 검사
 * 2. 실패 시 return (el-form이 에러 메시지 자동 표시)
 * 3. isSubmitting = true → 중복 클릭 방지
 * 4. partsService.create(formData.value) → API 호출
 * 5. 성공 시 ElMessage.success → router.push('/parts')
 * 6. 실패 시 ElMessage.error 표시
 * 7. finally: isSubmitting = false → 버튼 활성화
 */
async function onSubmit() {
  try {
    // 유효성 검사 - 실패 시 각 필드에 에러 메시지 표시 후 중단
    const valid = await formRef.value?.validate()
    if (!valid) return

    isSubmitting.value = true

    // 부품 등록 API 호출
    await partsService.create(formData.value)

    ElMessage.success('부품이 등록되었습니다.')

    // 등록 완료 후 목록 페이지로 이동
    router.push('/parts')

  } catch (e) {
    ElMessage.error('부품 등록에 실패했습니다.')
  } finally {
    // 성공/실패 여부와 관계없이 버튼 활성화
    isSubmitting.value = false
  }
}

/**
 * onCancel - 취소 버튼 클릭 핸들러
 * 입력 내용을 저장하지 않고 목록 페이지로 이동
 */
function onCancel() {
  router.push('/parts')
}
</script>

<template>
  <div class="parts-new">

    <!--
      페이지 헤더
      제목과 취소 버튼을 상단에 배치
    -->
    <div class="page-header">
      <h2>부품 등록</h2>
    </div>

    <!--
      폼 카드 영역
      el-card로 감싸 시각적으로 구분
    -->
    <el-card>
      <!--
        PartForm:
        ref="formRef"      - validate() 메서드 호출을 위한 인스턴스 참조
        v-model="formData" - 입력값과 formData ref 양방향 바인딩
                             → 입력 시 formData.value 자동 갱신
                             → onSubmit에서 formData.value를 API에 전달
      -->
      <PartForm
          ref="formRef"
          v-model="formData"
          mode="create"
      />

      <!--
        버튼 영역
        저장/취소 버튼을 우측 정렬
      -->
      <div class="form-actions">
        <!--
          취소 버튼
          클릭 시 onCancel() → router.push('/parts')
        -->
        <el-button @click="onCancel">취소</el-button>

        <!--
          저장 버튼
          :loading="isSubmitting" - API 호출 중 스피너 + 비활성화
          @click="onSubmit"       - 클릭 시 유효성 검사 후 API 호출
        -->
        <el-button
            type="primary"
            :loading="isSubmitting"
            @click="onSubmit"
        >
          저장
        </el-button>
      </div>
    </el-card>

  </div>
</template>

<style scoped>
/**
 * 페이지 전체 컨테이너
 * max-width로 폼이 너무 넓어지지 않도록 제한
 */
.parts-new {
  max-width: 700px;
  margin: 0 auto;
  padding: 20px;
}

/**
 * 페이지 헤더
 * 제목과 버튼을 양끝 정렬
 */
.page-header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  margin: 0;
  font-size: 20px;
}

/**
 * 버튼 영역
 * 버튼을 우측 정렬
 */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #eee;
}
</style>