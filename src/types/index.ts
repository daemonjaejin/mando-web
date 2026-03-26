/**
 * types/index.ts - 공통 TypeScript 타입 정의
 *
 * 역할: 프로젝트 전반에서 공유하는 타입을 한 곳에 모아 관리
 *       API 응답 래퍼, 인증, 부품, 생산 주문 관련 타입 포함
 *
 * 구성:
 *   - ApiResponse<T>    : 모든 API 응답의 공통 래퍼 구조
 *   - PageResponse<T>   : 페이지네이션 응답 공통 구조
 *   - User / UserRole   : 로그인 사용자 정보 및 역할
 *   - LoginRequest      : 로그인 요청 바디
 *   - LoginResponse     : 로그인 성공 응답 (토큰 + 유저)
 *   - Part              : 부품 정보 (구 타입, 현재 types/parts/index.ts 사용)
 *   - ProductionOrder   : 생산 주문 정보
 *   - RouteMeta 확장    : Vue Router 메타 타입 커스텀
 */

// ────────────────────────────────────────────────────────────
// 공통 API 응답 타입
// ────────────────────────────────────────────────────────────

/**
 * ApiResponse<T> - 모든 API 응답의 공통 래퍼
 *
 * 서버에서 모든 응답을 이 형식으로 통일하여 반환
 *   success : 요청 성공 여부
 *   message : 오류 메시지 또는 성공 메시지 (없으면 null)
 *   data    : 실제 응답 데이터 (제네릭 T로 타입 지정)
 *
 * 사용 예시:
 *   http.get<ApiResponse<User>>('/auth/me')
 *   → res.data.data 로 User 객체에 접근
 */
export interface ApiResponse<T> {
  success: boolean
  message: string | null
  data: T
}

/**
 * PageResponse<T> - 페이지네이션 응답의 공통 구조
 *
 * Spring Page 객체와 호환되는 구조
 *   content       : 현재 페이지의 데이터 배열
 *   totalElements : 전체 데이터 수
 *   totalPages    : 전체 페이지 수
 *   size          : 페이지당 데이터 수
 *   number        : 현재 페이지 번호 (0-based)
 */
export interface PageResponse<T> {
  content: T[]
  totalElements: number
  totalPages: number
  size: number
  number: number
}

// ────────────────────────────────────────────────────────────
// 인증 관련 타입
// ────────────────────────────────────────────────────────────

/**
 * User - 로그인한 사용자 정보
 *
 * auth.store.ts의 user ref와 MainLayout의 사용자 표시에 사용
 */
export interface User {
  id: number
  username: string
  name: string
  email: string
  role: UserRole
  department: string
}

/**
 * UserRole - 사용자 역할 유니온 타입
 *
 * ADMIN   : 관리자 (모든 기능 접근 가능)
 * MANAGER : 매니저 (부품/생산 관리)
 * WORKER  : 작업자 (생산 현황 조회/수정)
 * VIEWER  : 조회자 (읽기 전용)
 */
export type UserRole = 'ADMIN' | 'MANAGER' | 'WORKER' | 'VIEWER'

/**
 * LoginRequest - 로그인 API 요청 바디
 *
 * authService.login()의 payload 타입
 * loginSchema(Zod)의 출력과 구조가 동일해야 함
 */
export interface LoginRequest {
  username: string
  password: string
}

/**
 * LoginResponse - 로그인 API 성공 응답 데이터
 *
 * ApiResponse<LoginResponse>.data 로 접근
 *   token : JWT 인증 토큰 → localStorage와 Axios Authorization 헤더에 사용
 *   user  : 로그인한 사용자 정보 → Pinia store에 저장
 */
export interface LoginResponse {
  token: string
  user: User
}

// ────────────────────────────────────────────────────────────
// 부품 관련 타입
// ────────────────────────────────────────────────────────────

/**
 * Part - 부품 정보 (공통 타입)
 *
 * 주의: 현재 실제 API 통신에는 types/parts/index.ts의 Part 타입을 사용
 *       이 타입은 초기 설계용으로 남겨둠
 */
export interface Part {
  id: number
  partNumber: string
  name: string
  category: string
  unit: string
  stockQuantity: number
  minStockLevel: number
  unitPrice: number
  supplierId: number
  supplierName: string
  createdAt: string
  updatedAt: string
}

// ────────────────────────────────────────────────────────────
// 생산 주문 관련 타입
// ────────────────────────────────────────────────────────────

/**
 * OrderStatus - 생산 주문 상태 유니온 타입
 *
 * PENDING     : 대기 중
 * IN_PROGRESS : 진행 중
 * COMPLETED   : 완료
 * CANCELLED   : 취소됨
 */
export type OrderStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'

/**
 * ProductionOrder - 생산 주문 정보
 *
 * ProductionView.vue에서 생산 주문 목록 표시에 사용 예정
 */
export interface ProductionOrder {
  id: number
  orderNumber: string
  partId: number
  partName: string
  quantity: number
  status: OrderStatus
  scheduledDate: string
  completedDate?: string  // 완료 전에는 undefined
  assignedTo?: string     // 담당자 (미배정 시 undefined)
  createdAt: string
}

// ────────────────────────────────────────────────────────────
// 라우터 메타 타입 확장
// ────────────────────────────────────────────────────────────

/**
 * RouteMeta 모듈 선언 확장
 *
 * Vue Router의 기본 RouteMeta 인터페이스에 커스텀 속성을 추가
 * router/index.ts의 meta 객체에서 타입 안전하게 사용 가능
 *
 * requiresAuth : true이면 로그인 필수 페이지 (Navigation Guard에서 확인)
 * title        : 브레드크럼과 document.title에 사용할 페이지 이름
 * roles        : 접근 허용 역할 배열 (추후 역할 기반 접근 제어에 사용 예정)
 */
declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    title?: string
    roles?: UserRole[]
  }
}
