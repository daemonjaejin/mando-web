/**
 * parts.service.ts - 부품 API 서비스
 *
 * 역할: 부품(Part) CRUD 관련 HTTP 요청을 캡슐화한 서비스 객체
 *       views/parts/index.vue 등에서 useQuery/useMutation과 함께 사용
 *
 * API 엔드포인트:
 *   GET    /api/parts          → 목록 조회 (페이지네이션 + 검색 조건)
 *   GET    /api/parts/:id      → 단건 조회
 *   POST   /api/parts          → 부품 등록
 *   POST   /api/parts/:id      → 부품 수정 (PUT 대신 POST 사용)
 *   DELETE /api/parts/:id      → 부품 삭제
 *
 * 응답 처리:
 *   모든 메서드는 .then(res => res.data.data)를 통해
 *   Axios 응답 래퍼(AxiosResponse)와 API 응답 래퍼(ApiResponse)를 벗겨내고
 *   실제 도메인 데이터만 반환
 */

import http from './http'
import type{Part, PartForm, PartSearchParams, PartPageResponse} from "@/types/parts"
import type {ApiResponse} from "@/types";

export const partsService = {
  /**
   * getAll - 부품 목록 조회 (페이지네이션 + 검색)
   *
   * @param params - { keyword?, page, size, unit?, active? }
   * @returns PartPageResponse → { content: Part[], totalElements, totalPages, size, number }
   *
   * params는 Axios가 쿼리 스트링으로 변환하여 전송
   * ex) GET /api/parts?keyword=볼트&page=1&size=10
   */
  getAll: (params: PartSearchParams) =>
      http.get<ApiResponse<PartPageResponse>>('/parts', {params})
          .then(res => res.data.data),

  /**
   * getById - 부품 단건 조회
   *
   * @param id - 조회할 부품의 ID
   * @returns Part 객체
   */
  getById: (id: number)=>
      http.get<ApiResponse<Part>>(`/parts/${id}`)
          .then(res => res.data.data),

  /**
   * create - 부품 등록
   *
   * @param data - 등록할 부품 데이터 (id, createdAt, updatedAt 제외)
   * @returns 생성된 Part 객체 (서버에서 id 등 자동 생성 필드 포함하여 반환)
   */
  create: (data: PartForm)=>
      http.post<ApiResponse<Part>>(`/parts`, data)
          .then(res => res.data.data),

  /**
   * update - 부품 수정
   *
   * @param id   - 수정할 부품의 ID
   * @param data - 수정할 필드만 포함한 Partial<PartForm> (일부 필드만 수정 가능)
   * @returns 수정된 Part 객체
   */
  update: (id: number, data: Partial<PartForm>)=>
      http.put<ApiResponse<Part>>(`/parts/${id}`, data)
          .then(res => res.data.data),

  /**
   * delete - 부품 삭제
   *
   * @param id - 삭제할 부품의 ID
   * @returns 삭제된 Part 객체 (서버 구현에 따라 null일 수 있음)
   */
  delete: (id: number)=>
      http.delete<ApiResponse<Part>>(`/parts/${id}`)
          .then(res => res.data.data)
}
