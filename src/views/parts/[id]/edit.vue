<script setup lang="ts">
/**
 * views/parts/[id]/edit.vue - 부품 수정 페이지
 *
 * 역할: 기존 부품 정보를 수정하는 페이지
 *       라우트 파라미터(:id)로 부품 상세 조회 후 폼에 바인딩
 *       수정 완료 시 partsService.update() 호출
 *
 * 데이터 흐름:
 * 1. 페이지 마운트
 *    → route.params.id 추출
 *    → partsService.getById(id) API 호출
 *    → 응답 데이터를 formData에 바인딩
 *
 * 2. 사용자 수정 후 저장
 *    → PartForm v-model="formData"
 *    → 저장 버튼 클릭 → onSubmit()
 *    → formRef.value.validate() 유효성 검사
 *    → partsService.update(id, formData) API 호출
 *    → 성공 시 ElMessage.success + /parts 로 이동
 *    → 실패 시 ElMessage.error 표시
 *
 * 라우트:
 *   /parts/:id/edit → 이 페이지
 *   수정 완료 후 → /parts 로 이동
 */
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { partsService } from '@/services/parts.service'
import type { PartForm } from '@/types/parts'
// edit.vue - fetchPart 수정
import { factoryService } from '@/services/factory.service'

const route = useRoute()
const router = useRouter()

/**
 * partId - 수정할 부품 ID
 * → route.params.id 에서 추출
 * → 문자열로 오므로 Number()로 변환
 */
const partId = Number(route.params.id)

/**
 * formRef - PartForm 컴포넌트 인스턴스 참조
 * → formRef.value.validate() 로 유효성 검사 실행
 */
const formRef = ref()

/**
 * formData - 수정 폼 데이터
 * → PartForm v-model로 양방향 바인딩
 * → onMounted에서 API 응답 데이터로 초기화
 * → 저장 버튼 클릭 시 partsService.update()에 전달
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
 * isLoading - 부품 상세 조회 로딩 상태
 * → true: API 호출 중 (폼 로딩 오버레이 표시)
 * → 데이터 로드 전에 폼이 빈 상태로 보이는 것을 방지
 */
const isLoading = ref(false)

/**
 * isSubmitting - 저장 버튼 로딩 상태
 * → true: API 호출 중 (버튼 비활성화 + 스피너 표시)
 * → 중복 클릭 방지
 */
const isSubmitting = ref(false)

// stockQty 별도로 저장
const stockQty = ref(0)

/**
 * fetchPart - 부품 상세 조회
 *
 * 호출 흐름:
 * onMounted
 *   → partsService.getById(partId)
 *   → 응답 데이터를 formData에 바인딩
 *   → PartForm에 기존 데이터 자동 표시
 *
 * 실패 시 에러 메시지 표시 후 목록으로 이동
 */
async function fetchPart() {
  try {
    isLoading.value = true
    const part = await partsService.getById(partId)

    // stockQty는 formData 밖에 별도 저장 (표시 전용)
    stockQty.value = part.stockQty

    formData.value = {
      partNo: part.partNo,
      partName: part.partName,
      unit: part.unit,
      safetyStock: part.safetyStock,
      maxStock: part.maxStock,
      factoryId: part.factoryId
    }

    /**
     * 공장명 표시 처리
     * formData.factoryId는 저장되어 있지만
     * PartForm의 factoryName(표시용)은 별도로 설정해야 함
     * → 공장 목록에서 해당 factoryId와 일치하는 공장명 찾아서 설정
     */
    const factories = await factoryService.getAll()
    const factory = factories.find(f => f.id === part.factoryId)
    if (factory) {
      // PartForm의 factoryName ref에 접근하기 위해 expose 필요
      formRef.value?.setFactoryName(`${factory.code} ${factory.name}`)
    }

  } catch (e) {
    console.error('에러:', e)
    ElMessage.error('부품 정보를 불러오지 못했습니다.')
    router.push('/parts')
  } finally {
    isLoading.value = false
  }
}

/**
 * onSubmit - 저장 버튼 클릭 핸들러
 *
 * 처리 흐름:
 * 1. formRef.value.validate() → 유효성 검사
 * 2. 실패 시 return (el-form이 에러 메시지 자동 표시)
 * 3. isSubmitting = true → 중복 클릭 방지
 * 4. partsService.update(partId, formData.value) → API 호출
 * 5. 성공 시 ElMessage.success → router.push('/parts')
 * 6. 실패 시 ElMessage.error 표시
 * 7. finally: isSubmitting = false → 버튼 활성화
 */
async function onSubmit() {
  try {
    const valid = await formRef.value?.validate()
    if (!valid) return

    isSubmitting.value = true

    // 부품 수정 API 호출
    await partsService.update(partId, formData.value)

    ElMessage.success('부품이 수정되었습니다.')

    // 수정 완료 후 목록 페이지로 이동
    router.push('/parts')

  } catch (e) {
    ElMessage.error('부품 수정에 실패했습니다.')
  } finally {
    isSubmitting.value = false
  }
}

/**
 * onCancel - 취소 버튼 클릭 핸들러
 * 수정 내용을 저장하지 않고 목록 페이지로 이동
 */
function onCancel() {
  router.push('/parts')
}

/**
 * onMounted - 컴포넌트 마운트 시 부품 상세 조회
 * 페이지 진입 즉시 기존 부품 데이터를 폼에 바인딩
 */
onMounted(() => {
  fetchPart()
})
</script>

<template>
  <div class="parts-edit">

    <!--
      페이지 헤더
      제목 표시
    -->
    <div class="page-header">
      <h2>부품 수정</h2>
    </div>

    <!--
      폼 카드 영역
      v-loading: 부품 상세 조회 중 로딩 오버레이 표시
                 데이터 로드 전에 빈 폼이 보이는 것을 방지
    -->
    <el-card v-loading="isLoading">

      <!--
        PartForm:
        ref="formRef"      - validate() 메서드 호출을 위한 인스턴스 참조
        v-model="formData" - 조회된 부품 데이터와 양방향 바인딩
                             → fetchPart() 완료 후 기존 데이터 자동 표시
                             → 입력 시 formData.value 자동 갱신
      -->
      <PartForm
          ref="formRef"
          v-model="formData"
          mode="edit"
          :stockQty="stockQty"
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
.parts-edit {
  max-width: 700px;
  margin: 0 auto;
  padding: 20px;
}

/**
 * 페이지 헤더
 * 제목을 상단에 배치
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