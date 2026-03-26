<script setup lang="ts">

/**
 * BaseTable 공통 테이블 컴포넌트
 *
 * 역할: el-table를 래핑한 공통 틀
 * 사용법: 컬럼 정의는 슬롯으로 주입받음
 *
 * 데이터 흐름:
 * 부모 컴포넌트
 *   → :data="list"       → props.data    → el-table :data
 *   → :loading="boolean" → props.loading → el-table v-loading
 *
 * 사용 예시:
 * <BaseTable :data="list" :loading="isLoading">
 *   <el-table-column prop="name" label="이름" />
 * </BaseTable>
 */


/**
 * Props 정의
 *
 * data    : 부모로부터 받은 테이블 데이터 배열
 *           → template의 el-table :data="data" 에 바인딩
 *           → el-table가 배열을 순회하며 각 row를 렌더링
 *
 * loading : 부모로부터 받은 로딩 상태 boolean
 *           → template의 el-table v-loading="loading" 에 바인딩
 *           → true일 때 테이블 위에 로딩 오버레이 자동 표시
 */
defineProps<{
  data: any[]
  loading?: boolean
}>()

</script>

<template>
  <!--
    el-table 속성 설명:

    v-loading="loading"
      - props.loading을 그대로 바인딩
      - Element Plus의 v-loading 디렉티브
      - true이면 테이블 전체에 스피너 오버레이 표시
      - false/undefined이면 오버레이 숨김

    :data="data"
      - props.data를 그대로 바인딩
      - el-table가 배열을 순회하며 각 항목을 한 행(row)으로 렌더링
      - el-table-column의 prop 속성으로 각 행의 키값을 지정해서 셀 표시

    border
      - boolean 속성 (값 없이 선언하면 true)
      - 모든 셀에 테두리 표시 → 가독성 향상

    stripe
      - boolean 속성 (값 없이 선언하면 true)
      - 홀수/짝수 행 배경색 교차 표시 (짝수 행 연한 회색)
      - 행 구분이 쉬워져 가독성 향상

    style="width: 100%"
      - 부모 컨테이너 너비에 맞게 테이블을 100% 확장
  -->
  <el-table
      v-loading="loading ?? false"
      :data="data"
      border
      stripe
      style="width: 100%"
  >
    <!--
      slot: 컬럼 정의를 외부(PartTable 등 도메인 컴포넌트)에서 주입받음
      - BaseTable은 테이블 틀과 공통 속성만 담당
      - 실제 컬럼(el-table-column)은 슬롯을 통해 도메인 컴포넌트가 정의
      - 이렇게 하면 BaseTable을 수정하지 않고 다양한 도메인에서 재사용 가능
    -->
    <slot/>
  </el-table>
</template>