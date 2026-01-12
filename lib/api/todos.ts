'use client';

import { createClient } from '@/lib/supabase/client';
import type { Todo, CreateTodoInput, UpdateTodoInput, TodoPriority } from '@/types/todo';

/**
 * 할 일 API 유틸리티 함수
 */

/**
 * 현재 사용자의 모든 할 일 조회
 */
export const fetchTodos = async (): Promise<Todo[]> => {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .order('created_date', { ascending: false });

  if (error) {
    console.error('할 일 조회 오류:', error);
    throw new Error('할 일을 불러오는 데 실패했습니다.');
  }

  return data || [];
};

/**
 * 할 일 생성
 */
export const createTodo = async (input: CreateTodoInput): Promise<Todo> => {
  const supabase = createClient();

  // 현재 세션 확인
  const { data: { session }, error: sessionError } = await supabase.auth.getSession();
  
  if (sessionError) {
    console.error('세션 확인 오류:', sessionError);
    throw new Error(`세션 오류: ${sessionError.message}`);
  }

  if (!session?.user) {
    console.error('세션 없음 - 다시 로그인 필요');
    throw new Error('로그인 세션이 만료되었습니다. 다시 로그인해주세요.');
  }

  const user = session.user;

  const newTodo = {
    user_id: user.id,
    title: input.title,
    description: input.description || null,
    due_date: input.due_date || null,
    priority: input.priority,
    category: input.category,
    completed: false,
  };

  const { data, error } = await supabase
    .from('todos')
    .insert(newTodo)
    .select()
    .single();

  if (error) {
    console.error('할 일 생성 오류:', error);
    throw new Error('할 일을 생성하는 데 실패했습니다.');
  }

  return data;
};

/**
 * 할 일 수정
 */
export const updateTodo = async (
  id: string,
  input: UpdateTodoInput
): Promise<Todo> => {
  const supabase = createClient();

  // updated_at은 트리거가 자동으로 설정하므로 제거
  const updates: Record<string, unknown> = {
    ...input,
  };

  const { data, error } = await supabase
    .from('todos')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('할 일 수정 오류:', error);
    
    // 권한 오류 처리
    if (error.code === 'PGRST301' || error.message.includes('policy')) {
      throw new Error('본인의 할 일만 수정할 수 있습니다.');
    }
    
    throw new Error('할 일을 수정하는 데 실패했습니다.');
  }

  return data;
};

/**
 * 할 일 완료 상태 토글
 */
export const toggleTodoComplete = async (
  id: string,
  completed: boolean
): Promise<Todo> => {
  const supabase = createClient();

  // updated_at은 트리거가 자동으로 설정
  const { data, error } = await supabase
    .from('todos')
    .update({ 
      completed,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('완료 상태 업데이트 오류:', error);
    
    if (error.code === 'PGRST301' || error.message.includes('policy')) {
      throw new Error('본인의 할 일만 수정할 수 있습니다.');
    }
    
    throw new Error('완료 상태를 업데이트하는 데 실패했습니다.');
  }

  return data;
};

/**
 * 할 일 삭제
 */
export const deleteTodo = async (id: string): Promise<void> => {
  const supabase = createClient();

  const { error } = await supabase
    .from('todos')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('할 일 삭제 오류:', error);
    
    if (error.code === 'PGRST301' || error.message.includes('policy')) {
      throw new Error('본인의 할 일만 삭제할 수 있습니다.');
    }
    
    throw new Error('할 일을 삭제하는 데 실패했습니다.');
  }
};

/**
 * 검색 + 필터 + 정렬이 적용된 할 일 조회
 */
export const fetchFilteredTodos = async (options?: {
  searchQuery?: string;
  statusFilter?: 'all' | 'active' | 'completed' | 'overdue';
  priorityFilter?: 'high' | 'medium' | 'low' | 'all';
  categoryFilter?: string[];
  sortBy?: 'priority' | 'dueDate' | 'createdDate' | 'title';
}): Promise<Todo[]> => {
  const supabase = createClient();

  let query = supabase.from('todos').select('*');

  // 검색 (제목 또는 설명)
  if (options?.searchQuery) {
    query = query.or(
      `title.ilike.%${options.searchQuery}%,description.ilike.%${options.searchQuery}%`
    );
  }

  // 우선순위 필터
  if (options?.priorityFilter && options.priorityFilter !== 'all') {
    query = query.eq('priority', options.priorityFilter);
  }

  // 카테고리 필터
  if (options?.categoryFilter && options.categoryFilter.length > 0) {
    query = query.overlaps('category', options.categoryFilter);
  }

  // 정렬
  switch (options?.sortBy) {
    case 'priority':
      // 우선순위 정렬은 클라이언트에서 처리 (high > medium > low)
      query = query.order('created_date', { ascending: false });
      break;
    case 'dueDate':
      query = query.order('due_date', { ascending: true, nullsFirst: false });
      break;
    case 'title':
      query = query.order('title', { ascending: true });
      break;
    case 'createdDate':
    default:
      query = query.order('created_date', { ascending: false });
      break;
  }

  const { data, error } = await query;

  if (error) {
    console.error('할 일 조회 오류:', error);
    throw new Error('할 일을 불러오는 데 실패했습니다.');
  }

  let todos = data || [];

  // 상태 필터 (클라이언트에서 처리)
  if (options?.statusFilter && options.statusFilter !== 'all') {
    const now = new Date();
    todos = todos.filter((todo) => {
      switch (options.statusFilter) {
        case 'active':
          return !todo.completed && (!todo.due_date || new Date(todo.due_date) >= now);
        case 'completed':
          return todo.completed;
        case 'overdue':
          return !todo.completed && todo.due_date && new Date(todo.due_date) < now;
        default:
          return true;
      }
    });
  }

  // 우선순위 정렬 (클라이언트에서 처리)
  if (options?.sortBy === 'priority') {
    const priorityOrder: Record<TodoPriority, number> = { high: 0, medium: 1, low: 2 };
    todos.sort((a, b) => {
      const aPriority = a.priority as TodoPriority;
      const bPriority = b.priority as TodoPriority;
      return priorityOrder[aPriority] - priorityOrder[bPriority];
    });
  }

  return todos;
};

