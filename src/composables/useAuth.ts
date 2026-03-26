/**
 * useAuth - 인증 관련 Composable
 *
 * 역할: 로그인/로그아웃 처리 로직과 UI 피드백(ElMessage, 라우팅)을 캡슐화
 *       컴포넌트에서 직접 store를 호출하지 않고 이 composable을 통해 사용
 *
 * 데이터 흐름:
 *   handleLogin(payload)
 *     → auth.login(payload)           → authService.login() → API POST /auth/login
 *     → ElMessage.success(환영 메시지)
 *     → router.push(redirect || '/')  → 로그인 전 접근했던 페이지 또는 홈으로 이동
 *
 *   handleLogout()
 *     → auth.logout()                 → authService.logout() → API POST /auth/logout
 *     → ElMessage.success(로그아웃 메시지)
 *     → router.push('/login')         → 로그인 페이지로 이동
 *
 * 사용 예시:
 *   const { handleLogin, handleLogout } = useAuth()
 *   await handleLogin({ username, password })
 */

import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { ElMessage } from 'element-plus'
import type { LoginRequest } from '@/types'

export function useAuth() {
  const auth = useAuthStore()
  const router = useRouter()
  const route = useRoute()

  /**
   * handleLogin - 로그인 처리
   *
   * @param payload - { username, password }
   *
   * 처리 순서:
   *   1. auth.login(payload) → store에서 API 호출 및 토큰/유저 저장
   *   2. 환영 메시지 표시 (로그인한 사용자 이름 포함)
   *   3. redirect 쿼리 파라미터가 있으면 해당 페이지로, 없으면 홈('/')으로 이동
   *      → router.beforeEach에서 미인증 접근 시 ?redirect=원래경로 를 붙여주기 때문
   */
  async function handleLogin(payload: LoginRequest) {
    await auth.login(payload)
    ElMessage.success(`환영합니다, ${auth.user?.name}님!`)
    const redirect = (route.query.redirect as string) || '/'
    await router.push(redirect)
  }

  /**
   * handleLogout - 로그아웃 처리
   *
   * 처리 순서:
   *   1. auth.logout() → store에서 API 호출 및 클라이언트 상태/토큰 초기화
   *   2. 로그아웃 완료 메시지 표시
   *   3. 로그인 페이지('/login')으로 이동
   */
  async function handleLogout() {
    await auth.logout()
    ElMessage.success('로그아웃 되었습니다.')
    await router.push('/login')
  }

  return {
    user: auth.user,          // 현재 로그인한 사용자 정보
    isLoggedIn: auth.isLoggedIn, // 로그인 여부 (token + user 모두 존재할 때 true)
    handleLogin,
    handleLogout,
  }
}
