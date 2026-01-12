/**
 * AI 기능 관련 타입 정의
 */

import { TodoPriority, TodoCategory } from './todo';

/**
 * 자연어 할 일 입력
 */
export interface NaturalLanguageTodoInput {
  /** 자연어로 입력된 할 일 텍스트 */
  text: string;
}

/**
 * AI가 추출한 구조화된 할 일 데이터
 */
export interface ParsedTodoData {
  /** 할 일 제목 */
  title: string;
  /** 상세 설명 (선택) */
  description?: string;
  /** 마감일 (ISO 8601 형식, 선택) */
  due_date?: string;
  /** 우선순위 */
  priority: TodoPriority;
  /** 카테고리 목록 */
  category: TodoCategory[];
}

/**
 * AI 할 일 생성 API 응답
 */
export interface GenerateTodoResponse {
  /** 성공 여부 */
  success: boolean;
  /** 파싱된 할 일 데이터 */
  data?: ParsedTodoData;
  /** 오류 메시지 */
  error?: string;
}

