<template>
  <div class="login-page">
    <div class="login-card">
      <!-- 로고 영역: 시스템 아이콘 + 제목 + 영문 부제목 -->
      <div class="login-header">
        <el-icon :size="48" color="#409eff"><Setting /></el-icon>
        <h1 class="login-title">부품 제조 관리 시스템</h1>
        <p class="login-subtitle">Auto Parts Manufacturing System</p>
      </div>

      <!--
        로그인 폼
          ref="formRef"           - Element Plus 폼 인스턴스 참조 (직접 validate 호출 시 사용)
          :model="formValues"     - vee-validate와 연동된 reactive 객체 바인딩
          label-position="top"   - 라벨을 입력 필드 위에 배치
          @submit.prevent="onSubmit" - 기본 submit 동작 막고 vee-validate의 handleSubmit 호출
      -->
      <el-form
        ref="formRef"
        :model="formValues"
        label-position="top"
        class="login-form"
        @submit.prevent="onSubmit"
      >
        <!--
          아이디 입력 필드
            :error="errors.username" - vee-validate의 username 필드 오류 메시지 표시
            v-model="formValues.username" - reactive getter/setter로 vee-validate 연동
            v-bind="usernameAttrs"   - vee-validate가 요구하는 이벤트 핸들러 등 속성 주입
            autocomplete="username"  - 브라우저 자동완성 기능 활성화
        -->
        <el-form-item label="아이디" :error="errors.username">
          <el-input
            v-model="formValues.username"
            v-bind="usernameAttrs"
            placeholder="아이디를 입력하세요"
            prefix-icon="User"
            size="large"
            autocomplete="username"
          />
        </el-form-item>

        <!--
          비밀번호 입력 필드
            type="password"           - 입력값을 마스킹하여 표시
            show-password             - 비밀번호 표시/숨김 토글 버튼 추가
            autocomplete="current-password" - 브라우저 비밀번호 관리자 연동
        -->
        <el-form-item label="비밀번호" :error="errors.password">
          <el-input
            v-model="formValues.password"
            v-bind="passwordAttrs"
            type="password"
            placeholder="비밀번호를 입력하세요"
            prefix-icon="Lock"
            size="large"
            show-password
            autocomplete="current-password"
          />
        </el-form-item>

        <!--
          로그인 버튼
            native-type="submit" - HTML form submit 이벤트 발생 → @submit.prevent="onSubmit" 호출
            :loading="isSubmitting" - vee-validate의 제출 중 상태 → 버튼에 스피너 표시
            block                - 버튼을 부모 너비에 맞게 100% 확장
        -->
        <el-button
          type="primary"
          size="large"
          native-type="submit"
          :loading="isSubmitting"
          class="login-btn"
          block
        >
          로그인
        </el-button>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * LoginView.vue - 로그인 페이지
 *
 * 역할: 사용자 인증을 위한 로그인 폼 제공
 *       Zod 스키마 기반 유효성 검사와 vee-validate 폼 상태 관리를 사용
 *
 * 데이터 흐름:
 *   사용자 입력
 *     → vee-validate (실시간 유효성 검사 - loginSchema 기준)
 *     → 오류 시 errors.username / errors.password 에 메시지 저장 → 폼에 표시
 *     → onSubmit() 호출
 *       → handleSubmit() → values(유효한 데이터) 전달
 *         → handleLogin(values) → auth.store.login() → API POST /auth/login
 *           → 성공: 환영 메시지 + redirect 또는 '/'로 이동
 *           → 실패: ElMessage.error('아이디 또는 비밀번호가 올바르지 않습니다.')
 *
 * 핵심 라이브러리:
 *   - vee-validate : 폼 상태(isSubmitting, errors) 및 handleSubmit 제공
 *   - @vee-validate/zod : Zod 스키마를 vee-validate validationSchema로 변환
 *   - loginSchema : 아이디 최소 3자, 비밀번호 최소 6자 규칙 정의
 */
import { reactive } from 'vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { loginSchema } from '@/schemas/auth.schema'
import { useAuth } from '@/composables/useAuth'
import { ElMessage } from 'element-plus'

const { handleLogin } = useAuth()

/**
 * useForm - vee-validate 폼 설정
 *
 * validationSchema: loginSchema → 입력값 변경 시 자동으로 Zod 스키마 검사 실행
 * handleSubmit     → 유효성 통과 시에만 콜백 실행
 * isSubmitting     → API 호출 중 true (버튼 로딩 상태에 사용)
 * errors           → 각 필드의 유효성 오류 메시지 객체
 * defineField      → 필드별 모델과 속성을 분리하여 반환
 */
const { handleSubmit, isSubmitting, errors, defineField } = useForm({
  validationSchema: toTypedSchema(loginSchema),
})

/**
 * defineField - vee-validate 필드 등록
 *
 * [모델, 속성] 배열로 반환:
 *   모델: ref (입력값 읽기/쓰기)
 *   속성: vee-validate가 필요로 하는 이벤트 핸들러 등 (v-bind로 주입)
 */
const [usernameModel, usernameAttrs] = defineField('username')
const [passwordModel, passwordAttrs] = defineField('password')

/**
 * formValues - el-form의 :model에 바인딩할 reactive 객체
 *
 * el-form은 :model로 전달받은 객체를 사용하여 폼 상태를 관리
 * vee-validate의 ref(usernameModel, passwordModel)와 reactive 객체를
 * getter/setter로 연결하여 두 시스템이 동일한 값을 공유
 */
const formValues = reactive({
  get username() { return usernameModel.value ?? '' },
  set username(v: string) { usernameModel.value = v },
  get password() { return passwordModel.value ?? '' },
  set password(v: string) { passwordModel.value = v },
})

/**
 * onSubmit - 폼 제출 처리
 *
 * vee-validate의 handleSubmit으로 감싸서:
 *   - 유효성 검사 통과 시에만 콜백 실행
 *   - isSubmitting을 자동으로 true/false 관리
 *
 * API 오류는 서버 인증 실패로 간주하여 일반 오류 메시지 표시
 * (구체적인 오류 원인은 보안상 노출하지 않음)
 */
const onSubmit = handleSubmit(async (values) => {
  try {
    await handleLogin(values)
  } catch {
    ElMessage.error('아이디 또는 비밀번호가 올바르지 않습니다.')
  }
})
</script>

<style scoped>
/* 로그인 페이지: 화면 중앙 배치, 다크 그라디언트 배경 */
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
}

/* 로그인 카드: 흰색 배경, 둥근 모서리, 그림자 */
.login-card {
  width: 420px;
  background: white;
  border-radius: 16px;
  padding: 48px 40px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.3);
}

/* 로고 영역: 중앙 정렬 */
.login-header {
  text-align: center;
  margin-bottom: 36px;
}

.login-title {
  font-size: 22px;
  font-weight: 700;
  color: #1a1a2e;
  margin-top: 12px;
  margin-bottom: 4px;
}

.login-subtitle {
  font-size: 13px;
  color: #909399;
}

/* 폼: 세로 방향 flex, 항목 간 간격 */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

/* 로그인 버튼: 전체 너비, 고정 높이 */
.login-btn {
  margin-top: 12px;
  width: 100%;
  height: 44px;
  font-size: 16px;
  font-weight: 600;
}
</style>
