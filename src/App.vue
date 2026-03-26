<template>
  <!--
    <router-view />
      - Vue Router가 현재 URL에 매핑된 컴포넌트를 이 자리에 렌더링
      - 최상위 라우터 뷰: /login → LoginView, / → MainLayout(자식 라우트 포함)
      - 페이지 전환 시 컴포넌트가 교체되는 위치
  -->
  <router-view />
</template>

<script setup lang="ts">
/**
 * App.vue - 루트 컴포넌트
 *
 * 역할: 애플리케이션의 최상위 컴포넌트
 *       전역 스타일을 적용하고 <router-view />를 통해 현재 라우트 컴포넌트를 렌더링
 *
 * 구조:
 *   App.vue
 *     └─ <router-view />
 *           ├─ /login     → LoginView.vue  (인증 불필요)
 *           └─ /          → MainLayout.vue (인증 필요)
 *                 └─ <router-view /> (중첩)
 *                       ├─ /          → DashboardView.vue
 *                       ├─ /parts     → PartsView.vue
 *                       ├─ /production → ProductionView.vue
 *                       └─ /inventory  → InventoryView.vue
 */
</script>

<style>
/**
 * 전역 CSS 리셋
 *   - margin/padding: 0  → 브라우저 기본 여백 제거
 *   - box-sizing: border-box → 패딩/보더를 width에 포함 (레이아웃 계산 단순화)
 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/**
 * html, body, #app 높이 100% 설정
 *   - el-container height: 100vh 가 정상 동작하려면
 *     부모 체인(html → body → #app)의 height가 모두 100%여야 함
 *   - font-family: Noto Sans KR 우선, 시스템 폰트 폴백 순서로 적용
 */
html,
body,
#app {
  height: 100%;
  font-family: 'Noto Sans KR', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}
</style>
