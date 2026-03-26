/**
 * types/factory/index.ts - 공장 도메인 타입
 */

/**
 * Factory - 공장 엔티티 (API 응답 기준)
 *
 * id      : 공장 고유 식별자
 * code    : 공장 코드 (F01, F02 등)
 * name    : 공장명
 * address : 공장 주소
 */

export interface Factory{
    id: number
    code: string
    name: string
    address: string
}