<script setup lang="ts">

/**
 * BaseSearchBar 공통 검색바 컴포넌트
 *
 * 역할: 키워드 입력 + 추가 필터 슬롯 + 검색/초기화 버튼을 제공하는 공통 틀
 *       도메인 컴포넌트(PartSearchBar 등)가 이 컴포넌트를 감싸서 사용
 *
 * 데이터 흐름:
 *   부모 컴포넌트
 *     → v-model:keyword="keyword"  → defineModel<string>('keyword')  → el-input v-model
 *     → :placeholder="..."         → props.placeholder               → el-input :placeholder
 *     → :show-reset="true"         → props.showReset                 → 초기화 버튼 v-if
 *     → :loading="boolean"         → props.loading                   → 검색 버튼 :loading
 *     → @search                    → emit('search')                  → 검색 버튼 클릭 / 엔터키
 *     → @reset                     → emit('reset')                   → 초기화 버튼 클릭
 *
 * 슬롯:
 *   #filters  - 단위, 상태 등 도메인별 추가 필터를 주입받는 슬롯
 *   #buttons  - 기본 검색/초기화 버튼을 대체하거나 추가할 슬롯 (기본값 제공)
 *
 * 사용 예시:
 * <BaseSearchBar
 *   v-model:keyword="keyword"
 *   placeholder="부품번호 검색"
 *   :show-reset="true"
 *   @search="onSearch"
 *   @reset="onReset"
 * >
 *   <template #filters>
 *     <el-select v-model="unit" />
 *   </template>
 * </BaseSearchBar>
 */


/**
 * Props 정의
 *
 * placeholder : 키워드 입력창의 안내 문구
 *               → 미지정 시 '검색어를 입력하세요' 기본값 사용
 *
 * showReset   : 초기화 버튼 표시 여부
 *               → true 일 때만 초기화 버튼 렌더링
 *
 * loading     : 검색 버튼의 로딩 상태
 *               → API 호출 중 true 로 전달하면 버튼에 스피너 표시
 */
defineProps<{
  placeholder?: string
  showReset?: boolean
  loading?: boolean
}>()

/**
 * Emits 정의
 *
 * search : 검색 버튼 클릭 또는 엔터키 입력 시 발생
 *          → 부모에서 @search="onSearch" 로 수신
 *
 * reset  : 초기화 버튼 클릭 시 발생
 *          → 부모에서 @reset="onReset" 으로 수신하여 검색 조건 초기화
 */
const emit = defineEmits<{
  search: []
  reset: []
}>()

/**
 * keyword - 키워드 양방향 바인딩 (defineModel)
 *
 * defineModel 은 v-model:keyword 를 통해 부모와 양방향으로 동기화됨
 *   부모 → keyword.value 읽기
 *   el-input 입력 → keyword.value 쓰기 → 부모에 자동 반영
 */
const keyword = defineModel<string>('keyword', {
  default: ''
})

/**
 * onKeyEnter - 엔터키 입력 시 검색 이벤트 발생
 * el-input의 @keyup.enter 에 바인딩하여 키보드만으로도 검색 가능
 */
function onKeyEnter(){
  emit('search')
}

/**
 * onReset - 초기화 버튼 클릭 시 reset 이벤트 발생
 * 실제 상태 초기화는 부모(또는 도메인 컴포넌트)에서 처리
 */
function onReset(){
  emit('reset')
}

</script>

<template>
  <div class="base-search-bar">

    <!--
      키워드 입력 필드
        v-model="keyword"           - defineModel과 연결하여 부모와 양방향 동기화
        :placeholder                - props.placeholder가 없으면 기본 문구 사용
        clearable                   - 입력값 한 번에 지우는 X 버튼 표시
        @keyup.enter="onKeyEnter"   - 엔터키로도 검색 실행
    -->
    <el-input
        v-model = "keyword"
        :placeholder="placeholder ?? '검색어를 입력하세요'"
        clearable
        @keyup.enter="onKeyEnter"
    />

    <!--
      추가 필터 슬롯 (#filters)
        - 도메인 컴포넌트(PartSearchBar 등)가 단위, 상태 등 필터를 여기에 주입
        - 슬롯 미사용 시 아무것도 렌더링되지 않음
    -->
    <slot name="filters" />

    <!--
      버튼 영역 슬롯 (#buttons)
        - 기본값: 검색 버튼 + 조건부 초기화 버튼
        - 슬롯 사용 시 기본 버튼을 완전히 대체 가능
    -->
    <slot name="buttons">
      <!--
        검색 버튼
          type="primary"          - Element Plus 주 색상(파란색) 적용
          :loading="loading"      - 부모가 API 호출 중일 때 스피너 표시
          @click="emit('search')" - 클릭 시 search 이벤트 발생
      -->
      <el-button
          type="primary"
          :loading="loading"
          @click="emit('search')"
      >
        검색
      </el-button>

      <!--
        초기화 버튼
          v-if="showReset"   - props.showReset이 true 일 때만 렌더링
          @click="onReset"   - 클릭 시 reset 이벤트 발생 → 부모에서 조건 초기화
      -->
      <el-button
          v-if="showReset"
          @click="onReset"
      >
        초기화
      </el-button>
    </slot>

  </div>
</template>

<style scoped>
/* 검색바 컨테이너: flexbox로 입력 필드, 필터, 버튼을 한 줄에 나열 */
.base-search-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 16px;
  background: #fff;
  border-radius: 4px;
  flex-wrap: wrap; /* 화면이 좁을 때 줄바꿈 허용 */
}

/* 키워드 입력 필드 고정 너비 */
.el-input {
  width: 240px;
}
</style>
