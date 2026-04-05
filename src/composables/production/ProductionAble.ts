import {ref, computed, onMounted, onUnmounted} from "vue";
import {keepPreviousData, useQuery} from "@tanstack/vue-query";
import {productionService} from "@/services/production.service.ts";
import {Production} from "@/types/production";

export function useProduction(){
    const keyword = ref("")
    const {data, isLoading, isError} = useQuery({
       queryKey: computed(() => [
           "production",
           keyword
       ]),
       queryFn:()=> productionService.getAll({
           keyword: keyword.value
       }),
       placeholderData: keepPreviousData
    });

    console.log('data', data)

    onMounted(() => {

    })

    onUnmounted(() => {

    })

    function onEdit(row:Production | null){
        console.log('onEdit', row)
    }

    function onDelete(row:Production | null){
        console.log('onDelete', row)
    }

    return {data, isLoading, isError, onEdit, onDelete}

}



