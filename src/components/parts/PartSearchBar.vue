<script setup lang="ts">
/**
 * PartSearchBar 부품 검색바 컴포넌트
 *
 * 역할: BaseSearchBar를 래핑한 부품 도메인 전용 검색바
 *       키워드 + 단위 필터 + 상태 필터 세 가지 조건을 제공
 *
 * 데이터 흐름:
 *   부모(views/parts/index.vue)
 *     → v-model:keyword="keyword"  → defineModel('keyword') → BaseSearchBar v-model:keyword
 *     → v-model:unit="unit"        → defineModel('unit')    → el-select (단위 필터)
 *     → v-model:active="active"    → defineModel('active')  → el-select (상태 필터)
 *     → @search                    → emit('search')         → BaseSearchBar @search
 *     → @reset                     → emit('reset')          → BaseSearchBar @reset
 *
 * 사용 예시:
 * <PartSearchBar
 *   v-model:keyword="keyword"
 *   v-model:unit="unit"
 *   v-model:active="active"
 *   @search="onSearch"
 *   @reset="onReset"
 * />
 */

/**
 * Emits 정의
 *
 * search : 검색 실행 요청 → BaseSearchBar의 @search에 연결 → 부모로 전파
 * reset  : 조건 초기화 요청 → BaseSearchBar의 @reset에 연결 → 부모로 전파
 */
  const emit = defineEmits<{
    search: []
    reset: []
  }>()

/**
 * defineModel - 부모와 양방향 바인딩되는 검색 조건 모델
 *
 * keyword : 부품번호 또는 부품명 키워드 검색
 * unit    : 단위 필터 (EA / KG / M / L), 빈 문자열이면 전체 조회
 * active  : 활성화 상태 필터 (true: 활성 / false: 비활성 / '': 전체)
 */
  const keyword = defineModel<string>('keyword', { default: '' })
  const unit = defineModel<string>('unit', { default: '' })
  const active = defineModel<boolean | ''>('active', { default: '' })

</script>

<template>
  <!--
    BaseSearchBar에 부품 도메인 설정을 주입
      v-model:keyword    - 키워드 양방향 바인딩
      placeholder        - 부품 도메인에 맞는 안내 문구
      :show-reset="true" - 초기화 버튼 항상 표시
      @search / @reset   - 이벤트를 부모로 전파
  -->
  <BaseSearchBar
      v-model:keyword="keyword"
      placeholder="부품번호, 부품명 검색"
      :show-reset="true"
      @search="emit('search')"
      @reset="emit('reset')"
  >
    <!--
      #filters 슬롯: 부품 도메인 전용 추가 필터
        BaseSearchBar의 키워드 입력 옆에 단위/상태 필터가 삽입됨
    -->
    <template #filters>

      <!--
        단위 필터
          v-model="unit"  - defineModel('unit')과 양방향 바인딩
          clearable       - 선택 해제 버튼 표시 (전체 조회로 복귀)
          EA: 개수, KG: 무게, M: 길이, L: 부피
      -->
      <el-select
          v-model="unit"
          placeholder="단위"
          clearable
          style="width: 100%"
      >
        <el-option label="EA" value="EA" />
        <el-option label="kG" value="KG" />
        <el-option label="M" value="M" />
        <el-option label="L" value="L" />
      </el-select>

      <!--
        상태 필터
          v-model="active"       - defineModel('active')과 양방향 바인딩
          :value="true / false"  - 문자열이 아닌 boolean 값으로 바인딩
          clearable              - 선택 해제 시 active = '' (전체 조회)
      -->
      <el-select
          v-model="active"
          placeholder="상태"
          clearable
          style="width: 100%"
      >
        <el-option label="활성화" :value="true" />
        <el-option label="비활성화" :value="false" />
      </el-select>
    </template>
  </BaseSearchBar>
</template>
