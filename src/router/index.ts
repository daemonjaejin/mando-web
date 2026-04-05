/**
 * router/index.ts - Vue Router 설정
 *
 * 역할: 클라이언트 라우팅 규칙 정의 및 네비게이션 가드 처리
 *
 * 라우트 구조:
 *   /login                  → LoginView.vue        (인증 불필요)
 *   /                       → MainLayout.vue       (인증 필요, 중첩 라우트의 껍데기)
 *     ├─ (index)            → DashboardView.vue
 *     ├─ parts              → views/parts/index.vue
 *     ├─ production         → ProductionView.vue
 *     └─ inventory          → InventoryView.vue
 *   /:pathMatch(.*)*        → NotFoundView.vue      (404 처리)
 *
 * Navigation Guard (beforeEach) 동작:
 *   1. 페이지 탭 타이틀 설정
 *   2. 토큰 있고 유저 없으면 → fetchProfile() (새로고침 대응)
 *   3. 인증 필요 페이지 + 미로그인 → /login?redirect=원래경로 로 리다이렉트
 *   4. 이미 로그인 상태에서 /login 접근 → /로 리다이렉트
 */

import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'

const router = createRouter({
  // createWebHistory: HTML5 History API 사용 (해시(#) 없는 깔끔한 URL)
  // import.meta.env.BASE_URL: vite.config의 base 설정값 (기본 '/')
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // ── 인증 불필요 ──────────────────────────────────────
    {
      path: '/login',
      name: 'Login',
      // 코드 스플리팅: 로그인 페이지는 첫 진입 시에만 번들 로드
      component: () => import('@/views/LoginView.vue'),
      meta: { requiresAuth: false, title: '로그인' },
    },

    // ── 인증 필요 (메인 레이아웃) ─────────────────────────
    {
      path: '/',
      // MainLayout이 el-aside + el-header + el-main을 제공
      // el-main 내부의 <router-view />에 자식 라우트가 렌더링됨
      component: () => import('@/components/layout/MainLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',   // '/' 경로에 정확히 매칭
          name: 'Dashboard',
          component: () => import('@/views/DashboardView.vue'),
          meta: { requiresAuth: true, title: '대시보드' },
        },
        {
          path: 'parts',
          name: 'Parts',
          // component: () => import('@/views/PartsView.vue'),
          component: () => import('@/views/parts/index.vue'),
          meta: { requiresAuth: true, title: '부품 관리' },
        },
        /**
         * 부품 등록 페이지
         * path: 'parts/new' → /parts/new
         * parts 목록에서 등록 버튼 클릭 시 이동
         */
        {
          path: 'parts/new',
          name: 'PartsNew',
          component: () => import('@/views/parts/new/index.vue'),
          meta: { requiresAuth: true, title: '부품 등록' },
        },
        /**
         * 부품 수정 페이지
         * path: 'parts/:id/edit' → /parts/1/edit
         * parts 목록에서 수정 버튼 클릭 시 이동
         * :id → route.params.id 로 접근
         */
        {
          path: 'parts/:id/edit',
          name: 'PartsEdit',
          component: () => import('@/views/parts/[id]/edit.vue'),
          meta: { requiresAuth: true, title: '부품 수정' },
        },
        {
          path: 'production',
          name: 'Production',
          component: () => import('@/views/production/index.vue'),
          meta: { requiresAuth: true, title: '생산 관리' },
        },
        {
          path: 'inventory',
          name: 'Inventory',
          component: () => import('@/views/InventoryView.vue'),
          meta: { requiresAuth: true, title: '재고 관리' },
        },
      ],
    },

    // ── 404 ─────────────────────────────────────────────
    // /:pathMatch(.*)*: 위에서 매칭되지 않은 모든 경로를 캐치
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { title: '페이지를 찾을 수 없습니다' },
    },
  ],
})

// ── Navigation Guard ──────────────────────────────────────
/**
 * beforeEach - 모든 라우트 이동 전에 실행되는 전역 가드
 *
 * @param to - 이동할 라우트 객체
 *
 * 처리 순서:
 *   1. document.title 갱신: "페이지명 | 부품 제조 관리 시스템" 형식
 *   2. 새로고침 대응: 토큰은 있으나 유저 정보 없을 때 fetchProfile() 재호출
 *      → Pinia store는 메모리에만 존재하므로 새로고침 시 초기화됨
 *      → 토큰은 localStorage에 유지되므로 이를 이용해 유저 정보를 복구
 *   3. 인증 필요 페이지 미로그인 접근 → Login 페이지로 리다이렉트
 *      → query.redirect에 원래 경로를 담아 로그인 후 복귀 가능
 *   4. 이미 로그인된 상태에서 /login 접근 → Dashboard로 리다이렉트
 */
router.beforeEach(async (to) => {
  const auth = useAuthStore()

  // 페이지 타이틀 설정
  document.title = to.meta.title
    ? `${to.meta.title} | 부품 제조 관리 시스템`
    : '부품 제조 관리 시스템'

  // 토큰은 있으나 유저 정보가 없으면 프로필 재조회 (새로고침 대응)
  if (auth.token && !auth.user) {
    await auth.fetchProfile()
  }

  // 인증이 필요한 페이지인데 로그인하지 않은 경우 → 로그인 페이지로 이동
  if (to.meta.requiresAuth && !auth.isLoggedIn) {
    return { name: 'Login', query: { redirect: to.fullPath } }
  }

  // 이미 로그인한 상태에서 로그인 페이지 접근 시 → 대시보드로 이동
  if (to.name === 'Login' && auth.isLoggedIn) {
    return { name: 'Dashboard' }
  }
})

export default router
