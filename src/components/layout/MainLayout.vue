<template>
  <!--
    el-container: 전체 레이아웃 컨테이너
      - height: 100vh → 뷰포트 전체 높이를 차지
      - overflow: hidden → 내부 스크롤은 각 영역에서 처리
  -->
  <el-container class="layout-container">

    <!-- ── 사이드바 ──────────────────────────────────────────── -->
    <!--
      el-aside: 좌측 사이드바
        :width="isCollapsed ? '64px' : '220px'"
          - isCollapsed가 true이면 아이콘만 보이는 64px
          - false이면 메뉴 텍스트 포함 220px
          - transition: width 0.3s ease → CSS에서 너비 변경 애니메이션 처리
    -->
    <el-aside :width="isCollapsed ? '64px' : '220px'" class="sidebar">

      <!-- 로고 영역: 아이콘 + 시스템명 텍스트 -->
      <div class="sidebar-logo">
        <el-icon :size="28" color="#409eff"><Setting /></el-icon>
        <!--
          v-show="!isCollapsed"
            - 사이드바 축소 시 텍스트 숨김 (v-if 와 달리 DOM 유지, display:none 처리)
        -->
        <span v-show="!isCollapsed" class="logo-text">APMS</span>
      </div>

      <!--
        el-menu: 네비게이션 메뉴
          :default-active="activeMenu"  - 현재 라우트 경로를 활성 메뉴로 표시
          :collapse="isCollapsed"       - true이면 아이콘만 표시하는 축소 모드
          router                        - index 값을 router.push()에 전달하여 라우팅
          background-color / text-color / active-text-color - 다크 사이드바 색상 설정
      -->
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapsed"
        router
        class="sidebar-menu"
        background-color="#1a1a2e"
        text-color="#c0caf5"
        active-text-color="#409eff"
      >
        <!-- index 값이 router.push()의 path로 사용됨 -->
        <el-menu-item index="/">
          <el-icon><Odometer /></el-icon>
          <template #title>대시보드</template>
        </el-menu-item>

        <el-menu-item index="/parts">
          <el-icon><Tools /></el-icon>
          <template #title>부품 관리</template>
        </el-menu-item>

        <el-menu-item index="/production">
          <el-icon><Operation /></el-icon>
          <template #title>생산 관리</template>
        </el-menu-item>

        <el-menu-item index="/inventory">
          <el-icon><Box /></el-icon>
          <template #title>재고 관리</template>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <!-- ── 메인 영역 (헤더 + 콘텐츠) ───────────────────────── -->
    <el-container class="main-wrapper">

      <!-- ── 헤더 ──────────────────────────────────────────── -->
      <el-header class="header">
        <div class="header-left">
          <!--
            사이드바 접기/펼치기 버튼
              :icon="isCollapsed ? 'Expand' : 'Fold'"
                - 축소 상태면 Expand 아이콘, 펼침 상태면 Fold 아이콘
              @click="isCollapsed = !isCollapsed" - 토글
          -->
          <el-button
            link
            :icon="isCollapsed ? 'Expand' : 'Fold'"
            @click="isCollapsed = !isCollapsed"
            class="collapse-btn"
          />

          <!--
            브레드크럼: 홈 > 현재 페이지
              currentTitle - route.meta.title에서 가져옴
              v-if="currentTitle" - 타이틀이 없으면 두 번째 항목 미표시
          -->
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/' }">홈</el-breadcrumb-item>
            <el-breadcrumb-item v-if="currentTitle">{{ currentTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <!-- 우측 헤더: 사용자 정보 + 로그아웃 드롭다운 -->
        <div class="header-right">
          <!--
            el-dropdown: 사용자 아바타 클릭 시 드롭다운 메뉴 표시
              @command="handleCommand" - 메뉴 아이템의 command 값을 받아 처리
          -->
          <el-dropdown @command="handleCommand">
            <div class="user-info">
              <el-avatar :size="32" :icon="UserFilled" />
              <!-- auth.user?.name: store에 저장된 로그인 사용자 이름 표시 -->
              <span class="user-name">{{ auth.user?.name ?? '사용자' }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <!-- disabled: 역할 표시 전용 (클릭 불가) -->
                <el-dropdown-item disabled>
                  <span class="user-role">{{ roleLabel }}</span>
                </el-dropdown-item>
                <!-- divided: 구분선 추가, command="logout" → handleCommand에서 처리 -->
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon>
                  로그아웃
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- ── 콘텐츠 영역 ────────────────────────────────────── -->
      <el-main class="main-content">
        <!--
          router-view + transition: 페이지 전환 시 fade 애니메이션 적용
            v-slot="{ Component }" - 현재 라우트 컴포넌트를 슬롯으로 받음
            mode="out-in"          - 이전 컴포넌트가 사라진 후 새 컴포넌트 진입 (깜빡임 방지)
        -->
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
/**
 * MainLayout.vue - 메인 레이아웃 컴포넌트
 *
 * 역할: 인증 후 모든 페이지에서 공통으로 사용하는 레이아웃
 *       좌측 사이드바(네비게이션) + 상단 헤더 + 우측 콘텐츠 영역으로 구성
 *
 * 구조:
 *   el-container (전체)
 *     ├─ el-aside  (사이드바: 로고 + 네비게이션 메뉴)
 *     └─ el-container (우측)
 *           ├─ el-header (헤더: 접기 버튼 + 브레드크럼 + 사용자 메뉴)
 *           └─ el-main   (콘텐츠: router-view → 각 페이지 컴포넌트)
 *
 * 데이터 흐름:
 *   useAuthStore() → auth.user  → 헤더 사용자 이름/역할 표시
 *   useRoute()     → route.path → activeMenu (현재 메뉴 활성화)
 *   useRoute()     → route.meta.title → currentTitle (브레드크럼 + 탭 타이틀)
 *   useAuth()      → handleLogout → 로그아웃 처리
 */
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { UserFilled } from '@element-plus/icons-vue'
import { useAuthStore } from '@/stores/auth.store'
import { useAuth } from '@/composables/useAuth'

const auth = useAuthStore()
const { handleLogout } = useAuth()
const route = useRoute()

// 사이드바 축소/확장 상태 (true: 축소 → 아이콘만 표시)
const isCollapsed = ref(false)

// 현재 라우트 경로 → el-menu의 :default-active에 바인딩하여 메뉴 활성화
const activeMenu = computed(() => route.path)

// 현재 라우트 메타의 title → 브레드크럼 두 번째 항목에 표시
const currentTitle = computed(() => route.meta.title as string | undefined)

/**
 * roleLabel - 사용자 역할 코드를 한국어 라벨로 변환
 *
 * auth.user?.role 값(ADMIN, MANAGER, WORKER, VIEWER)을
 * 드롭다운 메뉴에 표시할 한국어 텍스트로 매핑
 */
const roleLabel = computed(() => {
  const roleMap: Record<string, string> = {
    ADMIN: '관리자',
    MANAGER: '매니저',
    WORKER: '작업자',
    VIEWER: '조회자',
  }
  return roleMap[auth.user?.role ?? ''] ?? ''
})

/**
 * handleCommand - 드롭다운 메뉴 명령 처리
 *
 * @param command - el-dropdown-item의 command 속성값
 *                  현재 'logout' 만 처리 (추후 확장 가능)
 */
async function handleCommand(command: string) {
  if (command === 'logout') {
    await handleLogout()
  }
}
</script>

<style scoped>
/* 전체 레이아웃: 뷰포트 전체 높이, 내부 overflow 방지 */
.layout-container {
  height: 100vh;
  overflow: hidden;
}

/* ── 사이드바 ──────────────────────────────────────────── */
.sidebar {
  background-color: #1a1a2e;
  transition: width 0.3s ease; /* 너비 변경 시 부드러운 애니메이션 */
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.sidebar-logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  flex-shrink: 0; /* 로고 영역은 축소되지 않음 */
}

.logo-text {
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  letter-spacing: 2px;
}

.sidebar-menu {
  flex: 1;
  border-right: none;
  overflow-y: auto;  /* 메뉴 항목이 많을 때 스크롤 */
  overflow-x: hidden;
}

/* 활성 메뉴 항목: 배경 하이라이트 + 우측 파란 보더 */
:deep(.el-menu-item.is-active) {
  background-color: rgba(64, 158, 255, 0.15) !important;
  border-right: 3px solid #409eff;
}

/* ── 헤더 ───────────────────────────────────────────────── */
.header {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.collapse-btn {
  font-size: 20px;
  color: #606266;
}

.header-right {
  display: flex;
  align-items: center;
}

/* 사용자 정보 영역: 호버 시 배경 강조 */
.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 8px;
  transition: background 0.2s;
}

.user-info:hover {
  background: #f5f7fa;
}

.user-name {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.user-role {
  font-size: 12px;
  color: #909399;
}

/* ── 콘텐츠 ─────────────────────────────────────────────── */
.main-content {
  background: #f5f7fa;
  padding: 24px;
  overflow-y: auto; /* 콘텐츠가 길 때 스크롤 */
}

/* ── 페이지 전환 애니메이션 ─────────────────────────────── */
/* mode="out-in": 이전 페이지 fade-out 완료 후 새 페이지 fade-in */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
