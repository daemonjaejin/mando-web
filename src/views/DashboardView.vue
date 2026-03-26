<template>
  <div class="page-container">
    <div class="page-header">
      <h2 class="page-title">대시보드</h2>
      <p class="page-desc">자동차 부품 제조 현황을 한눈에 확인하세요.</p>
    </div>

    <!--
      요약 카드 그리드
        :gutter="20"  - 컬럼 간 간격 20px
        v-for="stat"  - stats 배열을 순회하며 카드 렌더링
        :xs="24" :sm="12" :lg="6"
          - 모바일(xs): 1열 (전체 너비)
          - 태블릿(sm): 2열 (12/24 = 50%)
          - 데스크탑(lg): 4열 (6/24 = 25%)
    -->
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="24" :sm="12" :lg="6" v-for="stat in stats" :key="stat.label">
        <el-card class="stat-card" shadow="never">
          <div class="stat-content">
            <!--
              아이콘 배경색: stat.bgColor로 각 카드별 다른 색상 적용
              아이콘 색상:   stat.color로 아이콘 자체 색상 지정
            -->
            <div class="stat-icon" :style="{ background: stat.bgColor }">
              <el-icon :size="24" :color="stat.color">
                <!-- stat.icon: 동적으로 Element Plus 아이콘 컴포넌트 렌더링 -->
                <component :is="stat.icon" />
              </el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-label">{{ stat.label }}</p>
              <p class="stat-value">{{ stat.value }}</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
/**
 * DashboardView.vue - 대시보드 페이지
 *
 * 역할: 부품 제조 시스템의 주요 현황 지표를 카드 형태로 요약 표시
 *       MainLayout의 콘텐츠 영역에 렌더링되는 메인 홈 화면
 *
 * 현재 구현: 정적 데이터로 UI 구조 시연
 * 추후 개선: API를 통해 실제 집계 데이터 조회 (useQuery 활용)
 *
 * 데이터 구조:
 *   stats 배열의 각 항목:
 *     label    : 지표 이름 (카드 하단 작은 텍스트)
 *     value    : 지표 값  (카드 하단 큰 숫자)
 *     icon     : Element Plus 아이콘 컴포넌트
 *     color    : 아이콘 색상
 *     bgColor  : 아이콘 배경 색상 (아이콘 색상의 연한 버전)
 */
import { Tools, Operation, Box, WarningFilled } from '@element-plus/icons-vue'

/**
 * stats - 대시보드 요약 카드 데이터
 *
 * 현재는 하드코딩된 목업 데이터
 * 실제 서비스에서는 API에서 집계 데이터를 받아 채워야 함
 */
const stats = [
  { label: '전체 부품 종류', value: '1,248', icon: Tools, color: '#409eff', bgColor: '#ecf5ff' },
  { label: '진행 중인 생산', value: '37', icon: Operation, color: '#67c23a', bgColor: '#f0f9eb' },
  { label: '재고 부족 품목', value: '12', icon: WarningFilled, color: '#e6a23c', bgColor: '#fdf6ec' },
  { label: '총 재고 수량', value: '84,520', icon: Box, color: '#909399', bgColor: '#f4f4f5' },
]
</script>

<style scoped>
/* 페이지 최대 너비 제한 */
.page-container {
  max-width: 1400px;
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 22px;
  font-weight: 700;
  color: #303133;
}

.page-desc {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.stat-row {
  margin-bottom: 24px;
}

/* 카드: 둥근 모서리, 모바일 대응 하단 마진 */
.stat-card {
  border-radius: 12px;
  margin-bottom: 16px;
}

/* 카드 내용: 아이콘과 수치를 가로로 배치 */
.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* 아이콘 배경: 정사각형, 둥근 모서리 */
.stat-icon {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0; /* 아이콘 크기 고정 */
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 4px;
}

/* 수치: 굵고 크게 표시 */
.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #303133;
}
</style>
