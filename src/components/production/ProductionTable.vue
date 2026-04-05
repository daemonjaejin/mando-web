<template>
  <BaseTable
      :data="data"
      :loading="loading"
  >
    <el-table-column prop="id" />
    <el-table-column prop="lineCode" />
    <el-table-column prop="partId" />
    <el-table-column prop="targetQty" />
    <el-table-column prop="defectQty" />
    <el-table-column prop="productionDate" />
    <el-table-column prop="factoryId" />
    <el-table-column prop="createAt" />
    <el-table-column>
      <template #default="{row}">
        <el-button size="small" @click="emit('edit', row)">수정</el-button>
        <el-button @click="emit('delete', row)">삭제</el-button>
      </template>
    </el-table-column>
  </BaseTable>
</template>
<script setup lang="ts">
  import {Production} from "@/types/production";
  defineProps<{
    data: Production[]
    loading: false
  }>()
  const emit = defineEmits<{
    (e: 'edit', row: Production): void
    (e: 'delete', row: Production): void
  }>()
</script>