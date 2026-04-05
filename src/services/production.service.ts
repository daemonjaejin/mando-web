import type {ProductionParams, ProductionResponse} from "@/types/production";
import type {ApiResponse} from "@/types";
import http from "./http";

export const productionService = {
    getAll: (params: ProductionParams)=>
        http.get<ApiResponse<ProductionResponse>>('/production', {params})
            .then(res => res.data.data)
}