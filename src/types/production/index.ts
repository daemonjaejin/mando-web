import {PageResponse} from "@/types";

export interface Production{
    id: bigint
    lineCode: string
    partId: bigint
    targetQty: number
    actualQty: number
    defectQty: number
    productionDate: Date
    factoryId: bigint
    createdAt: Date
}

export type ProductionForm = Omit<Production, 'lineCode' | 'targetQty' | 'actualQty' | 'defectQty'>

export type ProductionParams = {
    keyword?: string
}

export type ProductionResponse = PageResponse<Production>
