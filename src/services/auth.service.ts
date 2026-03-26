/**
 * auth.service.ts - 인증 API 서비스
 *
 * 역할: 인증 관련 HTTP 요청을 캡슐화한 서비스 객체
 *       auth.store.ts에서 호출하여 서버와 통신
 *
 * API 엔드포인트:
 *   POST /api/auth/login  → 로그인 (토큰 + 유저 정보 반환)
 *   POST /api/auth/logout → 로그아웃 (서버 세션/토큰 무효화)
 *   GET  /api/auth/me     → 현재 로그인한 유저 정보 조회 (새로고침 대응)
 */

import http from './http'
import type { ApiResponse, LoginRequest, LoginResponse } from '@/types'

export const authService = {
  /**
   * login - 로그인 API 호출
   *
   * @param payload - { username: string, password: string }
   * @returns ApiResponse<LoginResponse> → { token: string, user: User }
   *
   * 응답의 data.data.token을 localStorage에 저장하고
   * data.data.user를 Pinia store에 저장하여 인증 상태 유지
   */
  login(payload: LoginRequest) {
    return http.post<ApiResponse<LoginResponse>>('/auth/login', payload)
  },

  /**
   * logout - 로그아웃 API 호출
   *
   * 서버에서 해당 토큰을 블랙리스트 처리하거나 세션을 종료
   * 실패해도 클라이언트에서는 토큰을 삭제하므로 catch 블록에서 무시
   */
  logout() {
    return http.post('/auth/logout')
  },

  /**
   * getProfile - 현재 로그인한 유저 정보 조회
   *
   * @returns ApiResponse<User> → 로그인한 사용자의 User 객체
   *
   * 새로고침 시 Pinia store가 초기화되므로
   * localStorage의 토큰으로 유저 정보를 재조회하는 데 사용
   * → router/index.ts의 beforeEach 가드에서 호출됨
   */
  getProfile() {
    return http.get<ApiResponse<LoginResponse['user']>>('/auth/me')
  },
}
