'use client';

import { Todo } from '@/types/todo';
import { TodoCard } from './TodoCard';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

/**
 * 할 일 목록 컴포넌트 Props
 */
interface TodoListProps {
  /** 할 일 목록 */
  todos: Todo[];
  /** 로딩 상태 */
  isLoading?: boolean;
  /** 완료 상태 토글 핸들러 */
  onToggleComplete?: (id: string, completed: boolean) => void;
  /** 수정 버튼 클릭 핸들러 */
  onEdit?: (todo: Todo) => void;
  /** 삭제 버튼 클릭 핸들러 */
  onDelete?: (id: string) => void;
}

/**
 * 할 일 목록을 표시하는 컴포넌트
 */
export const TodoList = ({
  todos,
  isLoading = false,
  onToggleComplete,
  onEdit,
  onDelete,
}: TodoListProps) => {
  /**
   * 로딩 스켈레톤 렌더링
   */
  const renderLoadingSkeleton = () => (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="p-4 border rounded-lg space-y-3">
          <div className="flex items-start gap-3">
            <Skeleton className="h-5 w-5 rounded" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-6 w-3/4" />
              <div className="flex gap-2">
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-5 w-16" />
              </div>
            </div>
          </div>
          <Skeleton className="h-4 w-full" />
          <div className="flex justify-between pt-2">
            <Skeleton className="h-4 w-32" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-8 rounded" />
              <Skeleton className="h-8 w-8 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  /**
   * 빈 상태 렌더링
   */
  const renderEmptyState = () => (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="rounded-full bg-primary/10 p-6 mb-4">
        <CheckCircle2 className="h-12 w-12 text-primary" />
      </div>
      <h3 className="text-xl font-semibold mb-2">아직 할 일이 없습니다</h3>
      <p className="text-muted-foreground mb-6 max-w-sm">
        새로운 할 일을 추가하거나 AI를 활용해 자동으로 생성해 보세요.
      </p>
    </div>
  );

  /**
   * 오류 상태 렌더링 (할 일이 배열이 아닌 경우)
   */
  const renderErrorState = () => (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="rounded-full bg-destructive/10 p-6 mb-4">
        <AlertCircle className="h-12 w-12 text-destructive" />
      </div>
      <h3 className="text-xl font-semibold mb-2">문제가 발생했습니다</h3>
      <p className="text-muted-foreground max-w-sm">
        할 일 목록을 불러오는 중 오류가 발생했습니다. 페이지를 새로고침해 주세요.
      </p>
    </div>
  );

  // 로딩 중
  if (isLoading) {
    return renderLoadingSkeleton();
  }

  // 데이터 유효성 검사
  if (!Array.isArray(todos)) {
    console.error('TodoList: todos가 배열이 아닙니다.', todos);
    return renderErrorState();
  }

  // 빈 상태
  if (todos.length === 0) {
    return renderEmptyState();
  }

  // 할 일 목록 렌더링
  return (
    <div className="space-y-4">
      {todos.map((todo) => (
        <TodoCard
          key={todo.id}
          todo={todo}
          onToggleComplete={onToggleComplete}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
};

