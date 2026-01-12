'use client';

import { Todo } from '@/types/todo';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Edit, Trash2 } from 'lucide-react';
import { formatDate, isPast } from '@/lib/utils/date';

/**
 * 할 일 카드 컴포넌트 Props
 */
interface TodoCardProps {
  /** 할 일 데이터 */
  todo: Todo;
  /** 완료 상태 토글 핸들러 */
  onToggleComplete?: (id: string, completed: boolean) => void;
  /** 수정 버튼 클릭 핸들러 */
  onEdit?: (todo: Todo) => void;
  /** 삭제 버튼 클릭 핸들러 */
  onDelete?: (id: string) => void;
}

/**
 * 개별 할 일을 표시하는 카드 컴포넌트
 */
export const TodoCard = ({
  todo,
  onToggleComplete,
  onEdit,
  onDelete,
}: TodoCardProps) => {
  /**
   * 우선순위에 따른 색상 반환
   */
  const getPriorityColor = (priority: Todo['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'medium':
        return 'bg-warning/10 text-warning border-warning/20';
      case 'low':
        return 'bg-primary/10 text-primary border-primary/20';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  /**
   * 우선순위 한글 레이블
   */
  const getPriorityLabel = (priority: Todo['priority']) => {
    switch (priority) {
      case 'high':
        return '높음';
      case 'medium':
        return '보통';
      case 'low':
        return '낮음';
      default:
        return priority;
    }
  };

  /**
   * 마감일 지연 여부 확인
   */
  const isOverdue = () => {
    if (!todo.due_date || todo.completed) return false;
    return isPast(todo.due_date);
  };

  return (
    <Card
      className={`transition-all hover:shadow-md ${
        todo.completed ? 'opacity-60' : ''
      } ${isOverdue() ? 'border-destructive/50' : ''}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <Checkbox
            checked={todo.completed}
            onCheckedChange={(checked) => {
              onToggleComplete?.(todo.id, checked as boolean);
            }}
            className="mt-1"
          />
          <div className="flex-1 space-y-2">
            <h3
              className={`text-lg font-semibold ${
                todo.completed ? 'line-through text-muted-foreground' : ''
              }`}
            >
              {todo.title}
            </h3>
            <div className="flex flex-wrap gap-2">
              <Badge
                variant="outline"
                className={getPriorityColor(todo.priority)}
              >
                {getPriorityLabel(todo.priority)}
              </Badge>
              {todo.category.map((cat) => (
                <Badge key={cat} variant="secondary">
                  {cat}
                </Badge>
              ))}
              {isOverdue() && (
                <Badge variant="destructive" className="animate-pulse">
                  지연
                </Badge>
              )}
            </div>
          </div>
        </div>
      </CardHeader>

      {todo.description && (
        <CardContent className="pb-3">
          <p
            className={`text-sm ${
              todo.completed ? 'line-through text-muted-foreground' : 'text-foreground'
            }`}
          >
            {todo.description}
          </p>
        </CardContent>
      )}

      <CardFooter className="flex items-center justify-between pt-3 border-t">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {todo.due_date && (
            <>
              <Calendar className="h-4 w-4" />
              <span className={isOverdue() ? 'text-destructive font-medium' : ''}>
                {formatDate(todo.due_date)}
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit?.(todo)}
            className="h-8 w-8 p-0"
          >
            <Edit className="h-4 w-4" />
            <span className="sr-only">수정</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete?.(todo.id)}
            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">삭제</span>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

