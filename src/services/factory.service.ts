/**
 * factory.service.ts - 공장 API 서비스
 *
 * 역할: 공장 관련 API 호출을 담당하는 서비스 레이어
 *
 * 데이터 흐름:
 * 컴포넌트(FactorySelectDialog)
 *   → factoryService.getAll() 호출
 *   → http.get('/api/factories')
 *   → Spring Boot /api/factories GET
 *   → ApiResponse<Factory[]> 반환
 *
 * 사용처:
 *   - FactorySelectDialog.vue : 공장 선택 팝업에서 목록 조회
 */
import http from '@/services/http'
import type {Factory} from "@/types/factory";

export const factoryService = {
    /**
     * 공장 목록 전체 조회
     *
     * 호출 흐름:
     * FactorySelectDialog 마운트
     *   → useQuery → factoryService.getAll()
     *   → GET /api/factories
     *   → ApiResponse<Factory[]> 반환
     *
     * 페이지네이션 없이 전체 조회
     * (공장 수가 많지 않아 전체 목록을 한번에 조회)
     */
    getAll(): Promise<Factory[]>{
        return http.get('/factories')
            .then(res => res.data.data)
    }
}

