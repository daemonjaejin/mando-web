/**
 * auth.schema.ts - 인증 폼 유효성 검사 스키마
 *
 * 역할: Zod를 사용하여 로그인 폼의 입력값 유효성 검사 규칙을 정의
 *       vee-validate의 toTypedSchema()와 함께 사용하여 LoginView에서 폼 검증 수행
 *
 * 데이터 흐름:
 *   LoginView.vue
 *     → useForm({ validationSchema: toTypedSchema(loginSchema) })
 *     → 사용자 입력 시 실시간 유효성 검사
 *     → 오류 메시지를 errors 객체에 담아 템플릿에 표시
 *
 * 사용 예시:
 *   import { loginSchema } from '@/schemas/auth.schema'
 *   const { handleSubmit, errors } = useForm({
 *     validationSchema: toTypedSchema(loginSchema)
 *   })
 */

import { z } from 'zod'

/**
 * loginSchema - 로그인 폼 유효성 검사 규칙
 *
 * username:
 *   - min(1): 빈 값 방지 (필수 입력)
 *   - min(3): 최소 3자 이상 (보안/형식 기준)
 *
 * password:
 *   - min(1): 빈 값 방지 (필수 입력)
 *   - min(6): 최소 6자 이상 (보안 기준)
 *
 * 주의: .min() 체이닝 시 앞의 조건이 먼저 평가됨
 *   → min(1) 실패 시 "입력해주세요" 메시지, min(3) 실패 시 "3자 이상" 메시지
 */
export const loginSchema = z.object({
  username: z
    .string()
    .min(1, '아이디를 입력해주세요.')
    .min(3, '아이디는 최소 3자 이상이어야 합니다.'),
  password: z
    .string()
    .min(1, '비밀번호를 입력해주세요.')
    .min(6, '비밀번호는 최소 6자 이상이어야 합니다.'),
})

/**
 * LoginFormValues - loginSchema에서 추론된 TypeScript 타입
 *
 * z.infer<typeof loginSchema>를 사용하여 스키마와 타입을 항상 동기화
 * → 스키마 수정 시 타입도 자동으로 업데이트됨
 * → handleSubmit의 values 파라미터 타입으로 사용
 */
export type LoginFormValues = z.infer<typeof loginSchema>
