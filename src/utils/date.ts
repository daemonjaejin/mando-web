/**
 * utils/date.ts - 날짜 유틸리티 함수
 *
 * 역할: dayjs를 사용하여 날짜 문자열을 사람이 읽기 좋은 형식으로 변환
 *       테이블 컬럼, 상세 페이지 등에서 날짜 표시에 사용
 *
 * 설정:
 *   dayjs.locale('ko') - 한국어 로케일 적용
 *   → 요일, 월 이름 등이 한국어로 표시됨
 *   → Element Plus의 dayjs를 재사용하여 번들 크기 최적화
 */

import {dayjs} from "element-plus";
import 'dayjs/locale/ko';

// 전역 한국어 로케일 설정
dayjs.locale('ko');

/**
 * formatDate - 날짜 문자열을 지정한 형식으로 변환
 *
 * @param dateStr - ISO 8601 형식의 날짜 문자열 (예: "2024-01-15T09:30:00")
 *                  undefined 또는 null이면 '-' 반환
 * @param format  - dayjs 형식 문자열 (기본값: 'YYYY-MM-DD HH:mm')
 *                  형식 토큰 예시:
 *                    YYYY: 4자리 연도 (2024)
 *                    MM  : 2자리 월 (01~12)
 *                    DD  : 2자리 일 (01~31)
 *                    HH  : 24시간제 시 (00~23)
 *                    mm  : 분 (00~59)
 * @returns 형식화된 날짜 문자열, 또는 입력이 없을 때 '-'
 *
 * 사용 예시:
 *   formatDate('2024-01-15T09:30:00')              → '2024-01-15 09:30'
 *   formatDate('2024-01-15T09:30:00', 'YYYY-MM-DD') → '2024-01-15'
 *   formatDate(null)                                → '-'
 *   formatDate(undefined)                           → '-'
 */
export function formatDate(
    dateStr: string | undefined | null,
    format: string = 'YYYY-MM-DD HH:mm'){
  if(!dateStr) return '-';
  return dayjs(dateStr).format(format)
}
