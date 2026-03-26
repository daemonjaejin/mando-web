<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">생산 관리</h2>
    </div>
    <!-- 생산 주문 목록 구현 예정 영역 -->
    <el-card shadow="never">
      <el-empty description="생산 주문 목록을 구현하세요." />
    </el-card>
  </div>
</template>

<script setup lang="ts">
/**
 * ProductionView.vue - 생산 관리 페이지 (미구현)
 *
 * 역할: 생산 주문 목록을 조회하고 관리하는 페이지
 *       현재는 플레이스홀더 상태이며 추후 구현 예정
 *
 * 추후 구현 내용:
 *   - 생산 주문 목록 테이블 (주문번호, 부품명, 수량, 상태, 예정일)
 *   - 주문 상태 변경 기능 (PENDING → IN_PROGRESS → COMPLETED)
 *   - 생산 주문 등록/수정/삭제
 *   - 담당자 배정 기능
 *
 * 관련 타입: types/index.ts의 ProductionOrder, OrderStatus
 * 관련 API : /api/production (미구현)
 */
</script>

<style scoped>
/* 페이지 최대 너비 제한 */
.page-container { max-width: 1400px; }
.page-header { margin-bottom: 24px; }
.page-title { font-size: 22px; font-weight: 700; color: #303133; }
</style>
