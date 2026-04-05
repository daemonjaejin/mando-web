<template>
  <div v-if="isError">
    데이터를 불러오지 못했습니다.
  </div>
  <ProductionTable
      v-else
      :data="data?.content ?? []"
      :loading="isLoading ?? false"
      @edit="onEdit"
      @delete="onDelete"
  />
</template>
<script setup type="ts">

import ProductionTable from "@/components/production/ProductionTable.vue";
import {useProduction} from "@/composables/production/ProductionAble.ts"

const {data, isLoading, isError, onEdit, onDelete} = useProduction()

</script>