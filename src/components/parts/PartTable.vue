<script setup lang="ts">
/**
 * PartTable 부품 전용 테이블 컴포넌트
 *
 * 역할: BaseTable을 확장하여 부품 도메인 컬럼을 정의
 *
 * 데이터 흐름:
 * 부모(index.vue)
 *   → :data="data?.content ?? []"  → props.data    → BaseTable :data    → el-table 렌더링
 *   → :loading="isLoading"         → props.loading → BaseTable :loading → v-loading 오버레이
 *   → @edit="onEdit"               ← emit('edit', row)   ← 수정 버튼 클릭
 *   → @delete="onDelete"           ← emit('delete', row) ← 삭제 버튼 클릭
 *
 * 컴포넌트 계층:
 * index.vue → PartTable.vue → BaseTable.vue → el-table
 *
 * 이벤트:
 * - edit(row)   : 수정 버튼 클릭 시 → 부모에서 수정 다이얼로그 오픈
 * - delete(row) : 삭제 버튼 클릭 시 → 부모에서 삭제 확인 처리
 *
 * 사용 예시:
 * <PartTable
 *   :data="data?.content ?? []"
 *   :loading="isLoading"
 *   @edit="onEdit"
 *   @delete="onDelete"
 * />
 */
import * as date from '@/utils/date'
import type {Part} from '@/types/parts'

/**
 * Props 정의
 *
 * data    : 부모(index.vue)로부터 받은 부품 배열
 *           → template의 BaseTable :data="data" 에 바인딩
 *           → BaseTable이 내부적으로 el-table :data에 전달하여 행 렌더링
 *
 * loading : 부모(index.vue)로부터 받은 로딩 상태
 *           → template의 BaseTable :loading="loading" 에 바인딩
 *           → BaseTable이 내부적으로 el-table v-loading에 전달
 */

defineProps<{
  data: Part[]
  loading: boolean
}>()

/**
 * Emit 정의
 *
 * edit   : 수정 버튼 클릭 시 발생
 *          → 부모(index.vue)의 @edit="onEdit" 핸들러로 row 데이터 전달
 *
 * delete : 삭제 버튼 클릭 시 발생
 *          → 부모(index.vue)의 @delete="onDelete" 핸들러로 row 데이터 전달
 */

const emit = defineEmits<{
  (e: 'edit', row: Part): void
  (e: 'delete', row: Part) : void
}>()

</script>
<template>
  <!--
    BaseTable 속성 설명:

    :data="data"
      - props.data를 그대로 BaseTable에 전달
      - BaseTable → el-table :data로 이어져 행 렌더링

    :loading="loading"
      - props.loading을 그대로 BaseTable에 전달
      - BaseTable → el-table v-loading으로 이어져 오버레이 표시
  -->

  <BaseTable :data="data" :loading="loading">
    <!--
      el-table-column 공통 속성 설명:

      prop      : data 배열 객체의 키 이름
                  el-table가 각 row에서 해당 키의 값을 자동으로 셀에 렌더링
                  예) prop="partNo" → row.partNo 값을 셀에 표시
                  커스텀 렌더링이 필요한 경우 #default 슬롯을 사용

      label     : 컬럼 헤더(th)에 표시할 텍스트

      width     : 컬럼 고정 너비(px)
                  내용이 짧고 고정된 컬럼(번호, 단위 등)에 사용

      min-width : 최소 너비(px) 지정
                  테이블 전체 너비에서 고정 width 컬럼을 제외한
                  남은 공간을 min-width 비율로 나눠 채움 (반응형에 유리)

      align     : 셀 내용 정렬 (left / center / right)
                  숫자값은 right, 상태/버튼은 center가 일반적

      fixed     : 컬럼 고정 (left / right)
                  가로 스크롤 발생 시에도 해당 컬럼은 화면에 고정

      #default="{ row }"
                : prop만으로 렌더링이 어려운 경우 사용하는 커스텀 슬롯
                  현재 행의 데이터 객체를 row로 받아 자유롭게 렌더링 가능
    -->

    <!-- 부품번호: prop="partNo" → row.partNo 값 자동 렌더링, 고정 너비 -->
    <el-table-column prop="partNo" label="부품번호" width="120" />

    <!-- 부품명: 길이가 가변적이므로 min-width로 남은 공간 채움 -->
    <el-table-column prop="partName" label="부품명" width="150" />

    <!-- 단위: EA / KG / M / L 중 하나, 짧으므로 고정 너비 -->
    <el-table-column prop="unit" label="단위" width="80" />

    <!-- 재고수량: 읽기 전용 표시 -->
    <el-table-column prop="stockQty" label="재고수량" width="100" align="right" />

    <!-- 안전재고: 읽기 전용 표시 -->
    <el-table-column prop="safetyStock" label="안전재고" width="100" align="right" />

    <!-- 최대재고 추가 -->
    <el-table-column prop="maxStock" label="최대재고" width="100" align="right" />

    <!--
      상태 컬럼:
      prop="active" → row.active 참조
      boolean 값을 텍스트/색상으로 변환해야 하므로 #default 슬롯 사용
      #default="{ row }": 현재 행 데이터를 row로 받아 커스텀 렌더링
      el-tag :type : row.active가 true면 'success'(초록), false면 'danger'(빨강)
    -->
    <el-table-column prop="active" label="상태" width="90" align="center">
      <template #default="{ row }">
        <el-tag
            :type="row.active ? 'success' : 'danger'"
            size="small"
        >{{ row.active ? '활성화' : '비활성화' }}
        </el-tag>
      </template>
    </el-table-column>

    <!--
      등록일:
      prop="createdAt" → row.createdAt 참조
      ISO 문자열을 그대로 표시하면 가독성이 낮으므로 #default 슬롯 사용
      date.formatDate(value, format): utils/date.ts의 dayjs 포맷 함수
    -->
    <el-table-column prop="createdAt" label="등록일" width="140">
      <template #default="{ row }">
        {{ date.formatDate(row.createdAt, 'YYYY-MM-DD HH:mm') }}
      </template>
    </el-table-column>

    <!-- 최종수정일: 등록일과 동일한 방식으로 포맷 -->
    <el-table-column prop="updatedAt" label="최종수정일" width="140">
      <template #default="{ row }">
        {{ date.formatDate(row.updatedAt, 'YYYY-MM-DD HH:mm') }}
      </template>
    </el-table-column>

    <!--
      관리 버튼 컬럼:
      prop 없이 #default 슬롯만으로 버튼 렌더링
      fixed="right": 가로 스크롤 시에도 우측에 고정
      emit('edit', row)   → 부모(index.vue)의 onEdit(row) 호출
      emit('delete', row) → 부모(index.vue)의 onDelete(row) 호출
    -->

    <el-table-column label="관리" align="center" fixed="right">
      <template #default="{ row }">
        <!-- 수정 버튼: 클릭 시 edit 이벤트 발생, row 데이터를 부모로 전달 -->
        <el-button size="small" @click="emit('edit', row)">수정</el-button>
        <!-- 삭제 버튼: type="danger"로 빨간 버튼, 클릭 시 delete 이벤트 발생 -->
        <el-button size="small" @click="emit('delete', row)">삭제</el-button>
      </template>
    </el-table-column>

  </BaseTable>
</template>