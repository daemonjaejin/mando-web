<script setup lang="ts">
/**
 * PartForm 부품 폼 컴포넌트
 *
 * 역할: 부품 등록/수정에 사용되는 공통 폼 UI
 *       등록 페이지(parts/new)와 수정 페이지(parts/[id]/edit) 둘 다 사용
 *
 * 데이터 흐름:
 * 부모(등록/수정 페이지)
 *   → v-model="formData"       → defineModel → 각 el-form-item에 바인딩
 *   ← expose({ validate })     → 부모에서 formRef.value.validate() 호출
 *
 * 공장 선택 흐름:
 * 공장 선택 버튼 클릭
 *   → factoryDialogVisible = true
 *   → FactorySelectDialog 팝업 오픈
 *   → 공장 행 클릭
 *   → onFactorySelect(factory)
 *   → formData.factoryId 갱신
 *   → factoryName 갱신 (화면 표시용)
 *
 * 사용 예시:
 * <PartForm
 *   v-model="formData"
 *   ref="formRef"
 * />
 * // 부모에서 유효성 검사
 * const valid = await formRef.value?.validate()
 */
import { ref } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import type { PartForm as PartFormType } from '@/types/parts'
import type { Factory } from '@/types/factory'
import {Search} from "@element-plus/icons-vue";

/**
 * defineModel - 폼 데이터 양방향 바인딩
 *
 * modelValue : 부모(등록/수정 페이지)에서 전달받은 폼 데이터
 *              → 각 el-input, el-select의 v-model에 바인딩
 *              → 입력값 변경 시 부모의 formData 자동 동기화
 *
 * PartFormType 필드:
 *   partNo, partName, unit, safetyStock, maxStock, factoryId
 */
const formData = defineModel<PartFormType>({ required: true })

/**
 * elFormRef - el-form 인스턴스 참조
 * → validate(), resetFields() 등 el-form 메서드 직접 호출에 사용
 */
const elFormRef = ref<FormInstance>()

/**
 * factoryDialogVisible - 공장 선택 다이얼로그 열림/닫힘 상태
 * → true: FactorySelectDialog 팝업 표시
 * → false: 팝업 숨김
 */
const factoryDialogVisible = ref(false)

/**
 * factoryName - 화면에 표시할 공장명 (표시 전용)
 * → formData.factoryId는 실제 API 전송용
 * → factoryName은 사용자에게 공장명을 보여주기 위한 표시용
 * → 공장 선택 시 onFactorySelect에서 갱신
 */
const factoryName = ref('')


/**
 * rules - el-form 유효성 검사 규칙
 *
 * trigger: 'blur'  → 입력 필드에서 포커스가 벗어날 때 검사
 * trigger: 'change' → 값이 변경될 때마다 검사 (셀렉트에 적합)
 */
const rules: FormRules = {
  partNo: [{
    required: true,
    message: '부품번호를 입력해주세요.',
    trigger: 'blur'
  }],
  partName: [{
    required: true,
    message: '부품명을 입력해주세요.',
    trigger: 'blur'
  }],
  unit: [{
    required: true,
    message: '단위를 선택해주세요.',
    trigger: 'blur'
  }],
  factoryId: [{
    required: true,
    message: '공장을 입력해주세요.',
    trigger: 'blur'
  }],
}

/**
 * onFactorySelect - 공장 선택 핸들러
 *
 * 호출 흐름:
 * FactorySelectDialog 행 클릭
 *   → emit('select', factory)
 *   → 이 함수 실행
 *   → formData.factoryId 갱신 (API 전송용)
 *   → factoryName 갱신 (화면 표시용)
 *
 * @param factory - 선택된 공장 데이터
 */
function onFactorySelect(factory: Factory) {
  formData.value!.factoryId = factory.id
  factoryName.value = `${factory.code} ${factory.name}`
}

// Props 추가 - 수정 모드에서만 재고수량 표시
const props = defineProps<{
  /**
   * mode: 'create' | 'edit'
   * - create: 재고수량 숨김 (신규라 항상 0)
   * - edit: 재고수량 읽기 전용 표시
   */
  mode?: 'create' | 'edit'
  /**
   * stockQty: 현재 재고수량 (edit 모드에서만 표시)
   * → formData에 포함되지 않고 표시 전용
   */
  stockQty?: number
}>()

/**
 * validate - 폼 유효성 검사
 *
 * 호출 흐름:
 * 등록/수정 페이지 저장 버튼 클릭
 *   → formRef.value.validate()
 *   → el-form 각 필드 rules 검사
 *   → 모두 통과 시 true 반환 → API 호출 진행
 *   → 실패 시 false 반환 → 해당 필드에 에러 메시지 표시
 */
async function validate() {
  return await elFormRef.value?.validate()
}

// PartForm.vue
function setFactoryName(name: string) {
  factoryName.value = name
}

/**
 * expose - 부모 컴포넌트에서 접근 가능한 메서드 노출
 * ref를 통해 부모에서 validate()를 직접 호출할 수 있도록 노출
 */
defineExpose({ validate, setFactoryName })

</script>
<template>
  <!--
      el-form 속성 설명:

      ref="elFormRef"
        - el-form 인스턴스를 elFormRef에 저장
        - validate(), resetFields() 등 메서드 호출에 사용

      :model="formData"
        - defineModel formData를 바인딩
        - el-form이 rules 검사 시 이 객체의 필드를 참조

      :rules="rules"
        - 유효성 검사 규칙 바인딩
        - el-form-item의 prop과 rules의 키가 매핑되어 검사

      label-width="100px"
        - 모든 el-form-item의 라벨 너비를 100px로 통일
    -->
  <el-form
      ref="elFormRef"
      :model="formData"
      :rules="rules"
      label-width="100px"
  >
    <!--
      부품번호 입력
      prop="partNo" → rules.partNo 규칙과 매핑되어 유효성 검사
      v-model="formData.partNo" → 입력값이 부모의 formData.partNo와 동기화
    -->
    <el-form-item label="부품번호" prop="partNo">
      <el-input
          v-model="formData.partNo"
          placeholder="부품번호를 입력해주세요."
          clearable
      ></el-input>
    </el-form-item>
    <!--
      부품명 입력
      prop="partName" → rules.partName 규칙과 매핑
    -->
    <el-form-item label="부품명" prop="partName">
      <el-input
          v-model="formData.partName"
          placeholder="부품명을 입력해주세요."
          clearable
      />
    </el-form-item>

    <!--
        단위 선택
        prop="unit"     → rules.unit 규칙과 매핑
        trigger: change → 선택 즉시 유효성 검사
      -->
    <el-form-item label="단위" prop="unit">
      <el-select
          v-model="formData.unit"
          placeholder="단위를 선택해주세요."
          style="width: 100%"
      >
        <!-- EA: 개수, KG: 무게, M: 길이, L: 부피 -->
        <el-option label="EA" value="EA" />
        <el-option label="KG" value="KG" />
        <el-option label="M" value="M" />
        <el-option label="L" value="L" />
      </el-select>
    </el-form-item>

    <!-- template에 재고수량 추가 - edit 모드에서만 표시 -->

    <!-- 재고수량: edit 모드에서만 읽기 전용으로 표시 -->
    <el-form-item v-if="props.mode === 'edit'" label="재고수량">
      <!--
        readonly  : 직접 입력 불가
        disabled  : 비활성화 스타일 적용
        → 재고수량은 입출고 API로만 변경 가능하므로 수정 불가
      -->
      <el-input
          :model-value="stockQty ?? 0"
          readonly
          disabled
      />
    </el-form-item>

    <!--
      안전재고 입력
      el-input-number : 숫자 전용 입력 컴포넌트
      :min="0"        : 0 미만 입력 방지
      controls        : 증가/감소 버튼 표시
    -->
  <el-form-item label="안전재고" prop="safetyStock">
    <el-input-number
        v-model="formData.safetyStock"
        :min="0"
        controls-position="right"
        style="width: 100%"
    />
  </el-form-item>
      <!--
      최대재고 입력
      :min="0" : 0 미만 입력 방지
    -->
      <el-form-item label="최대재고" prop="maxStock">
        <el-input-number
            v-model="formData.maxStock"
            :min="0"
            controls-position="right"
            style="width: 100%"
        />
      </el-form-item>
      <!--
      공장 선택
      prop="factoryId" → rules.factoryId 규칙과 매핑
      직접 입력 대신 팝업 다이얼로그로 선택

      el-input readonly  : 직접 입력 불가, 팝업으로만 선택
      :model-value       : factoryName을 표시 (formData.factoryId가 아닌 공장명 표시)
      @click             : 클릭 시 FactorySelectDialog 팝업 오픈
      suffix-icon        : 우측에 돋보기 아이콘 표시 → 팝업 선택임을 시각적으로 표시
    -->
      <el-form-item label="공장" prop="factoryId">
        <el-input
            :model-value="factoryName"
            placeholder="공장을 선택해주세요."
            readonly
            @click="factoryDialogVisible = true"
            style="cursor: pointer"
        >
          <template #suffix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </el-form-item>
  </el-form>
  <!--
    FactorySelectDialog 공장 선택 팝업
    v-model="factoryDialogVisible" - 팝업 열림/닫힘 상태 바인딩
    @select="onFactorySelect"      - 공장 선택 시 핸들러 호출
                                     → formData.factoryId, factoryName 갱신
  -->
  <FactorySelectDialog
      v-model="factoryDialogVisible"
      @select="onFactorySelect"
  />
</template>