/**
 * main.ts - 애플리케이션 진입점
 *
 * 역할: Vue 앱 인스턴스를 생성하고 전역 플러그인을 등록한 뒤 #app에 마운트
 *
 * 플러그인 등록 순서:
 *   1. Pinia     - 전역 상태 관리 (auth.store 등)
 *   2. Router    - 클라이언트 라우팅
 *   3. ElementPlus - UI 컴포넌트 라이브러리 (한국어 locale 적용)
 *   4. VueQuery  - 서버 상태 관리 (API 데이터 캐싱)
 *
 * 데이터 흐름:
 *   createApp(App)
 *     → app.use(pinia)       → 전역 store 사용 가능
 *     → app.use(router)      → <router-view /> 동작
 *     → app.use(ElementPlus) → <el-*> 컴포넌트 사용 가능
 *     → app.use(VueQuery)    → useQuery / useMutation 사용 가능
 *     → app.mount('#app')    → index.html의 <div id="app">에 렌더링
 */

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin, QueryClient } from '@tanstack/vue-query'
import ElementPlus from 'element-plus'
import ko from 'element-plus/es/locale/lang/ko'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/dist/index.css'

import App from './App.vue'
import router from './router'

const app = createApp(App)
const pinia = createPinia()

// Element Plus 아이콘 전역 등록
// → <el-icon><Tools /></el-icon> 처럼 아이콘 이름으로 직접 사용 가능
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

/**
 * TanStack Vue Query 클라이언트 설정
 *
 * staleTime: 1000 * 60 * 5
 *   - 캐시된 데이터를 5분간 "신선"한 상태로 간주
 *   - 5분 이내 같은 queryKey 재호출 시 네트워크 요청 없이 캐시 반환
 *
 * retry: 1
 *   - API 호출 실패 시 1회 자동 재시도
 *   - 재시도 후에도 실패하면 isError 상태로 전환
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5분
      retry: 1,
    },
  },
})

app.use(pinia)
app.use(router)
app.use(ElementPlus, { locale: ko }) // 한국어 로케일 적용 (날짜 picker, 메시지 등)
app.use(VueQueryPlugin, { queryClient })

app.mount('#app')
