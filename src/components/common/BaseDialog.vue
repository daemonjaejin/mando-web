<script setup lang="ts">
  /**
   * BaseDialog 공통 다이얼로그 컴포넌트
   *
   * 역할: el-dialog를 래핑한 공통 다이얼로그 틀
   *       열림/닫힘 상태, 타이틀, 너비를 props로 받고
   *       내용은 슬롯으로 주입받음
   *
   * 데이터 흐름:
   *   → v-model="dialogVisible"  → modelValue → el-dialog v-model
   *   → :title="'부품 등록'"     → props.title → el-dialog :title
   *   → :width="'600px'"         → props.width → el-dialog :width
   *   ← @close                   ← el-dialog 닫힐 때 발생 → 부모에서 상태 초기화
   *
   * 슬롯:
   *   default  - 다이얼로그 본문 내용 (폼 등)
   *   footer   - 하단 버튼 영역 (확인/취소 등)
   *
   * 사용 예시:
   * <BaseDialog
   *   v-model="dialogVisible"
   *   title="부품 등록"
   *   width="600px"
   *   @close="onClose"
   * >
   *   <template #default>
   *     <PartForm ... />
   *   </template>
   *   <template #footer>
   *     <el-button @click="onCancel">취소</el-button>
   *     <el-button type="primary" @click="onConfirm">확인</el-button>
   *   </template>
   * </BaseDialog>
   */

  /**
   * Props 정의
   *
   * title  : 다이얼로그 상단 타이틀 텍스트
   *          → el-dialog :title 에 바인딩
   *
   * width  : 다이얼로그 너비
   *          → el-dialog :width 에 바인딩
   *          → 기본값 500px
   */
  defineProps<{
    title: string
    width?: string
  }>()

  /**
   * Emit 정의
   *
   * close : 다이얼로그가 닫힐 때 발생
   *         → el-dialog의 @close 이벤트를 부모로 전파
   *         → 부모에서 선택된 데이터 초기화, 폼 리셋 등 처리
   */
  const emit = defineEmits<{
    (e: 'close'): void
  }>()

  /**
   * defineModel - 다이얼로그 열림/닫힘 상태 양방향 바인딩
   *
   * visible : true이면 다이얼로그 열림, false이면 닫힘
   *           → el-dialog v-model 에 직접 바인딩
   *           → 부모에서 v-model="dialogVisible" 로 제어
   *           → el-dialog 우측 X 버튼 클릭 시 자동으로 false로 변경
   */
  const visible = defineModel<boolean>({ default: false })
</script>
<template>
  <!--
    el-dialog 속성 설명:

    v-model="visible"
      - defineModel visible과 직접 양방향 바인딩
      - true: 다이얼로그 표시 / false: 숨김
      - X 버튼 클릭 시 el-dialog가 visible을 자동으로 false로 변경
      - 부모의 v-model 값도 자동 동기화

    :title="title"
      - props.title을 바인딩
      - 다이얼로그 상단 헤더에 표시되는 텍스트

    :width="width ?? '500px'"
      - props.width가 없으면 기본값 500px 사용

    destroy-on-close
      - 다이얼로그가 닫힐 때 내부 DOM을 완전히 제거
      - 다음에 열릴 때 슬롯 내용이 새로 마운트됨
      - 폼 초기화, 상태 리셋에 유리

    @close="emit('close')"
      - el-dialog가 닫힐 때 발생하는 이벤트
      - 부모로 전파하여 선택 데이터 초기화 등 처리
  -->
  <el-dialog
      v-model="visible"
      :title="title"
      :width="width ?? '500px'"
      destroy-on-close
      @close="$emit('close')"
  >
    <!--
        default 슬롯: 다이얼로그 본문
        - 폼, 상세 내용 등 도메인 컴포넌트에서 주입
      -->
    <slot />
    <!--
        footer 슬롯: 하단 버튼 영역
        - 확인/취소 버튼 등 도메인 컴포넌트에서 주입
        - 미사용 시 el-dialog 기본 footer 없음
      -->
    <template #footer>
      <slot name="footer" />
    </template>
  </el-dialog>
</template>