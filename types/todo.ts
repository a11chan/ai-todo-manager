/**
 * 할 일 관리 서비스의 타입 정의
 */

/**
 * 할 일 우선순위
 */
export type TodoPriority = 'high' | 'medium' | 'low';

/**
 * 할 일 카테고리
 */
export type TodoCategory = '업무' | '개인' | '건강' | '학습' | '기타';

/**
 * 할 일 아이템
 */
export interface Todo {
  /** 고유 ID */
  id: string;
  /** 사용자 ID */
  user_id: string;
  /** 할 일 제목 */
  title: string;
  /** 상세 설명 */
  description?: string;
  /** 생성일 */
  created_date: string;
  /** 마감일 */
  due_date?: string;
  /** 우선순위 */
  priority: TodoPriority;
  /** 카테고리 목록 */
  category: TodoCategory[];
  /** 완료 여부 */
  completed: boolean;
  /** 최종 수정일 */
  updated_at?: string;
}

/**
 * 할 일 생성 입력 데이터
 */
export type CreateTodoInput = Omit<Todo, 'id' | 'user_id' | 'created_date' | 'completed' | 'updated_at'> & {
  completed?: boolean;
};

/**
 * 할 일 수정 입력 데이터
 */
export type UpdateTodoInput = Partial<Omit<Todo, 'id' | 'user_id' | 'created_date' | 'updated_at'>>;

