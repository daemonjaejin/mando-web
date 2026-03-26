/**
 * auth.store.ts - 인증 상태 관리 Pinia 스토어
 *
 * 역할: 로그인한 사용자 정보와 JWT 토큰을 전역으로 관리
 *       로그인/로그아웃/프로필 조회 액션을 제공
 *
 * 상태 지속성:
 *   token → localStorage에 저장 (새로고침 후에도 유지)
 *   user  → 메모리(ref)에만 저장 (새로고침 시 초기화 → fetchProfile로 복구)
 *
 * 데이터 흐름:
 *   login(payload)
 *     → authService.login() → API POST /auth/login
 *     → token.value 저장 + localStorage 저장
 *     → user.value 저장
 *
 *   logout()
 *     → authService.logout() → API POST /auth/logout (실패해도 계속)
 *     → _clearAuth() → token/user 초기화 + localStorage 삭제
 *
 *   fetchProfile()
 *     → authService.getProfile() → API GET /auth/me
 *     → user.value 저장 (새로고침 후 유저 정보 복구)
 *     → 실패 시 _clearAuth() (토큰 무효 → 로그아웃 처리)
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authService } from '@/services/auth.service'
import { TOKEN_KEY } from '@/services/http'
import type { User, LoginRequest } from '@/types'

export const useAuthStore = defineStore('auth', () => {
  // ── State ───────────────────────────────────────────────
  /** user - 현재 로그인한 사용자 정보 (null이면 비로그인) */
  const user = ref<User | null>(null)

  /**
   * token - JWT 인증 토큰
   *   초기값: localStorage에서 읽어옴 (새로고침 후 토큰 유지)
   *   null이면 비로그인 또는 토큰 만료
   */
  const token = ref<string | null>(localStorage.getItem(TOKEN_KEY))

  // ── Getters ─────────────────────────────────────────────
  /**
   * isLoggedIn - 로그인 여부 계산된 속성
   *
   * token과 user 모두 존재해야 true
   *   → token만 있고 user가 없는 새로고침 직후는 false
   *   → fetchProfile() 완료 후 user가 채워지면 true로 전환
   */
  const isLoggedIn = computed(() => !!token.value && !!user.value)

  // ── Actions ─────────────────────────────────────────────
  /**
   * login - 로그인 처리
   *
   * @param payload - { username, password }
   *
   * 처리 순서:
   *   1. authService.login() 호출 → 서버에서 token + user 반환
   *   2. token.value 갱신 + localStorage에 저장 (세션 유지)
   *   3. user.value 갱신 (isLoggedIn = true로 전환)
   */
  async function login(payload: LoginRequest) {
    const { data: res } = await authService.login(payload)
    token.value = res.data.token
    user.value = res.data.user
    localStorage.setItem(TOKEN_KEY, res.data.token)
  }

  /**
   * logout - 로그아웃 처리
   *
   * 서버 로그아웃 실패 시에도 클라이언트 상태는 반드시 초기화
   *   → try/catch의 catch는 무시, finally에서 _clearAuth() 보장 실행
   */
  async function logout() {
    try {
      await authService.logout()
    } catch {
      // 서버 로그아웃 실패 시에도 클라이언트 상태 초기화
    } finally {
      _clearAuth()
    }
  }

  /**
   * fetchProfile - 현재 로그인한 유저 정보 재조회
   *
   * 새로고침 시 Pinia store(메모리)가 초기화되므로
   * localStorage의 토큰으로 유저 정보를 복구하는 데 사용
   * → router/index.ts의 beforeEach 가드에서 호출됨
   *
   * 토큰이 없으면 즉시 종료 (이미 비로그인 상태)
   * API 호출 실패 시(토큰 만료/무효) _clearAuth()로 완전 로그아웃
   */
  async function fetchProfile() {
    if (!token.value) return
    try {
      const { data: res } = await authService.getProfile()
      user.value = res.data
    } catch {
      _clearAuth()
    }
  }

  /**
   * _clearAuth - 인증 상태 완전 초기화 (내부 함수)
   *
   * user, token ref를 null로 설정하고 localStorage의 토큰도 삭제
   * logout() 및 fetchProfile() 실패 시에 호출됨
   * (언더스코어 prefix: 외부에서 직접 호출하지 않는 내부 함수 관례)
   */
  function _clearAuth() {
    user.value = null
    token.value = null
    localStorage.removeItem(TOKEN_KEY)
  }

  return {
    user,
    token,
    isLoggedIn,
    login,
    logout,
    fetchProfile,
  }
})
