<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">재고 관리</h2>
    </div>
    <!-- 재고 현황 구현 예정 영역 -->
    <el-card shadow="never">
      <el-empty description="재고 현황을 구현하세요." />
    </el-card>
  </div>
</template>

<script setup lang="ts">
/**
 * InventoryView.vue - 재고 관리 페이지 (미구현)
 *
 * 역할: 부품별 재고 현황을 조회하고 관리하는 페이지
 *       현재는 플레이스홀더 상태이며 추후 구현 예정
 *
 * 추후 구현 내용:
 *   - 부품별 재고 현황 테이블 (부품명, 현재재고, 안전재고, 최대재고)
 *   - 재고 부족 경고 표시 (stockQty < safetyStock 인 항목 강조)
 *   - 재고 입출고 이력 조회
 *   - 재고 조정 기능
 *
 * 관련 타입: types/parts/index.ts의 Part (stockQty, safetyStock, maxStock)
 * 관련 API : /api/inventory (미구현)
 */
</script>

<style scoped>
/* 페이지 최대 너비 제한 */
.page-container { max-width: 1400px; }
.page-header { margin-bottom: 24px; }
.page-title { font-size: 22px; font-weight: 700; color: #303133; }
</style>
