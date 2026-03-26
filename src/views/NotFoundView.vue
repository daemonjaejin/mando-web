<template>
  <!--
    화면 중앙에 404 오류 결과 표시
    min-height: 100vh → 콘텐츠가 적어도 화면 전체를 차지
  -->
  <div class="not-found">
    <!--
      el-result: 결과 페이지 컴포넌트
        icon="warning"    - 경고 아이콘 표시
        title="404"       - 큰 제목
        sub-title="..."   - 부제목 (안내 문구)
    -->
    <el-result
      icon="warning"
      title="404"
      sub-title="요청하신 페이지를 찾을 수 없습니다."
    >
      <!--
        #extra 슬롯: 결과 아래에 추가 액션 버튼 배치
          @click="router.push('/')" - 홈 경로로 이동
      -->
      <template #extra>
        <el-button type="primary" @click="router.push('/')">홈으로 이동</el-button>
      </template>
    </el-result>
  </div>
</template>

<script setup lang="ts">
/**
 * NotFoundView.vue - 404 페이지
 *
 * 역할: 존재하지 않는 URL 접근 시 표시되는 오류 페이지
 *       router/index.ts의 /:pathMatch(.*)*  경로에 매핑됨
 *
 * 데이터 흐름:
 *   잘못된 URL 접근
 *     → router.beforeEach가 매칭 실패 감지
 *     → NotFoundView 렌더링
 *     → '홈으로 이동' 버튼 클릭 → router.push('/') → DashboardView로 이동
 */
import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<style scoped>
/* 404 페이지: 화면 전체 영역에서 중앙 배치 */
.not-found {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
