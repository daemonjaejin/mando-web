/**
 * http.ts - Axios HTTP 클라이언트 설정
 *
 * 역할: 모든 API 요청에서 공통으로 사용하는 Axios 인스턴스를 생성하고
 *       요청/응답 인터셉터를 등록하여 인증 토큰 주입 및 에러 처리를 자동화
 *
 * 데이터 흐름:
 *   서비스 함수(ex. authService.login())
 *     → http.post('/auth/login', payload)
 *       → [요청 인터셉터] localStorage에서 토큰 읽어 Authorization 헤더에 주입
 *       → 서버로 HTTP 요청 전송
 *       → [응답 인터셉터] 성공 시 response 그대로 반환
 *                         실패 시 상태코드에 따라 ElMessage 표시 및 처리
 */

import axios, { type AxiosInstance, type InternalAxiosRequestConfig, type AxiosResponse, type AxiosError } from 'axios'
import { ElMessage } from 'element-plus'

/** API 기본 URL: Vite 프록시를 통해 백엔드 서버로 전달됨 */
const BASE_URL = '/api'

/** localStorage에 JWT 토큰을 저장/조회할 때 사용하는 키 이름 */
const TOKEN_KEY = 'auth_token'

// ────────────────────────────────────────────────────────────
// Axios 인스턴스
// ────────────────────────────────────────────────────────────
/**
 * http - 공통 Axios 인스턴스
 *
 * baseURL: '/api' → 모든 요청 URL 앞에 자동으로 '/api' 접두사 추가
 * timeout: 15000  → 15초 내 응답 없으면 요청 취소
 * Content-Type   → JSON 요청 본문 형식 명시
 */
const http: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// ────────────────────────────────────────────────────────────
// 요청 인터셉터: JWT Bearer 토큰 주입
// ────────────────────────────────────────────────────────────
/**
 * 요청 인터셉터 - 모든 요청 전에 실행
 *
 * localStorage에서 토큰을 읽어 Authorization 헤더에 추가
 *   → 서버에서 JWT를 검증하여 사용자 인증 처리
 *   → 토큰이 없는 경우(비로그인 상태) 헤더 없이 그대로 요청
 */
http.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error: AxiosError) => Promise.reject(error),
)

// ────────────────────────────────────────────────────────────
// 응답 인터셉터: HTTP 오류 상태별 처리
// ────────────────────────────────────────────────────────────
/**
 * 응답 인터셉터 - 모든 응답 후에 실행
 *
 * 성공(2xx): response 객체를 그대로 반환 (서비스에서 .data로 접근)
 *
 * 실패 상태코드별 처리:
 *   401 Unauthorized  - 토큰 만료/무효 → localStorage 토큰 삭제 후 /login 이동
 *                       (순환 참조 방지: router.push 대신 window.location.href 사용)
 *   403 Forbidden     - 권한 없음 → 접근 권한 없음 메시지 표시
 *   500 Internal Error - 서버 오류 → 서버 오류 메시지 표시
 *   네트워크 오류      - error.response 없음 → 네트워크 확인 메시지 표시
 */
http.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY)
      ElMessage.error('인증이 만료되었습니다. 다시 로그인해주세요.')
      // 순환 참조 방지를 위해 직접 navigate (router import 시 초기화 문제 발생 가능)
      window.location.href = '/login'
    } else if (error.response?.status === 403) {
      ElMessage.error('접근 권한이 없습니다.')
    } else if (error.response?.status === 500) {
      ElMessage.error('서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.')
    } else if (!error.response) {
      ElMessage.error('네트워크 연결을 확인해주세요.')
    }
    return Promise.reject(error)
  },
)

export { TOKEN_KEY }
export default http
