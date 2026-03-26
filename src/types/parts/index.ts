/**
 * types/parts/index.ts - 부품(Part) 도메인 TypeScript 타입 정의
 *
 * 역할: 부품 관련 API 통신, 폼, 검색 조건에 사용되는 타입을 정의
 *       parts.service.ts, views/parts/index.vue 등에서 사용
 *
 * 타입 구성:
 *   Part             : 부품 엔티티 전체 필드 (API 응답 기준)
 *   PartForm         : 등록/수정용 (id, createdAt, updatedAt 제외)
 *   PartUpdateForm   : 수정용 (PartForm의 모든 필드를 optional로 처리)
 *   PartSearchParams : 목록 조회 API 쿼리 파라미터
 *   PartPageResponse : 목록 조회 API 페이지 응답 (PageResponse<Part> 재사용)
 */

import {PageResponse} from "@/types";

/**
 * Part - 부품 엔티티 (API 응답 기준 전체 필드)
 *
 * id          : 서버에서 자동 생성되는 고유 식별자
 * partNo      : 부품 번호 (사람이 읽는 식별자, 문자열 또는 숫자)
 * partName    : 부품 이름
 * unit        : 수량 단위 ('EA' | 'KG' | 'M' | 'L')
 * stockQty    : 현재 재고 수량
 * safetyStock : 안전 재고 수량 (이 수량 이하면 재고 부족 경고)
 * maxStock    : 최대 재고 수량 (과잉 재고 방지 기준)
 * factoryId   : 소속 공장 ID (외래키)
 * active      : 활성화 여부 (false이면 사용 중단된 부품)
 * createdAt   : 등록 일시 (ISO 8601 문자열, 서버에서 자동 설정)
 * updatedAt   : 최종 수정 일시 (ISO 8601 문자열, 서버에서 자동 갱신)
 */
export interface Part{
    id: number
    partNo: number | string
    partName: string
    unit: 'EA' | 'KG' | 'M' | 'L'
    stockQty: number
    safetyStock: number
    maxStock: number
    factoryId: number
    active: boolean
    createdAt?: string
    updatedAt?: string
}

/**
 * PartForm - 부품 등록/수정용 타입
 *
 * Part에서 서버 자동 생성/관리 필드를 제외
 *   - id, createdAt, updatedAt : 서버 자동 생성
 *   - stockQty                 : 입출고 API로만 변경 (직접 수정 불가)
 *   - active                   : 삭제 API로만 변경 (직접 수정 불가)
 *
 * 백엔드 PartCommand와 동일한 필드 구성:
 *   partNo, partName, unit, safetyStock, maxStock, factoryId
 */
export type PartForm = Omit<Part, 'id' | 'createdAt' | 'updatedAt' | 'stockQty' | 'active'>

/**
 * PartUpdateForm - 부품 수정용 타입 (부분 수정 가능)
 *
 * PartForm의 모든 필드를 optional로 만들어 일부 필드만 수정 가능
 * parts.service.ts의 update() 메서드에서 사용
 */
export type PartUpdateForm = Partial<Omit<Part, 'id' | 'createdAt' | 'updatedAt'>>

/**
 * PartSearchParams - 부품 목록 조회 API 쿼리 파라미터
 *
 * keyword : 부품번호 또는 부품명으로 검색 (미입력 시 전체 조회)
 * page    : 요청할 페이지 번호 (1-based 또는 서버 기준 확인 필요)
 * size    : 페이지당 항목 수
 *
 * Axios가 { params } 옵션으로 전달하면 자동으로 쿼리 스트링으로 변환됨
 * ex) /api/parts?keyword=볼트&page=1&size=10
 */
export type PartSearchParams = {
    /** 부품번호 또는 부품명 검색 키워드 */
    keyword?: string
    /** 단위 필터 (EA / KG / M / L, undefined이면 전체 조회) */
    unit?: string
    /** 상태 필터 (true: 활성, false: 비활성, undefined이면 전체 조회) */
    active?: boolean
    /** 현재 페이지 번호 (1부터 시작) */
    page: number
    /** 페이지당 항목 수 */
    size: number
}

// 이전에 별도로 정의한 페이지 응답 타입은 공통 PageResponse를 재사용하는 방식으로 변경
// export type PartPageableResponse = {
//     content: Part[]
//     totalElements: number
//     totalPages: number
//     page: number
//     size: number
// }

/**
 * PartPageResponse - 부품 목록 페이지 응답 타입
 *
 * 공통 PageResponse<T>에 Part를 지정하여 재사용
 * partsService.getAll()의 반환 타입에 사용
 */
export type PartPageResponse = PageResponse<Part>
