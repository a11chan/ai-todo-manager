# Todo 컴포넌트

AI 기반 할 일 관리 서비스의 핵심 컴포넌트 모음입니다.

## 📦 컴포넌트 목록

### 1. TodoCard
개별 할 일을 표시하는 카드 컴포넌트

**주요 기능:**
- 할 일 제목, 설명, 마감일 표시
- 우선순위 뱃지 (높음/보통/낮음)
- 카테고리 뱃지
- 완료 체크박스
- 마감일 지연 상태 표시
- 수정/삭제 버튼

### 2. TodoList
할 일 목록을 표시하는 컴포넌트

**주요 기능:**
- 할 일 목록 렌더링
- 로딩 스켈레톤 UI
- 빈 상태 UI
- 오류 상태 UI

### 3. TodoForm
할 일 추가/편집 폼 컴포넌트

**주요 기능:**
- 제목, 설명 입력
- 마감일 선택 (날짜/시간)
- 우선순위 선택
- 카테고리 다중 선택
- 폼 유효성 검사
- 추가/수정 모드 지원

## 🚀 사용 방법

### 기본 사용

```tsx
import { TodoList, TodoCard, TodoForm } from '@/components/todo';

// 할 일 목록 표시
<TodoList
  todos={todos}
  isLoading={false}
  onToggleComplete={(id, completed) => {
    // 완료 상태 토글 로직
  }}
  onEdit={(todo) => {
    // 수정 로직
  }}
  onDelete={(id) => {
    // 삭제 로직
  }}
/>

// 개별 할 일 카드
<TodoCard
  todo={todo}
  onToggleComplete={(id, completed) => {}}
  onEdit={(todo) => {}}
  onDelete={(id) => {}}
/>

// 할 일 추가 폼
<TodoForm
  onSubmit={async (data) => {
    // 할 일 생성 로직
    await createTodo(data);
  }}
  onCancel={() => {
    // 취소 로직
  }}
  isSubmitting={false}
/>

// 할 일 수정 폼
<TodoForm
  initialTodo={selectedTodo}
  onSubmit={async (data) => {
    // 할 일 수정 로직
    await updateTodo(selectedTodo.id, data);
  }}
  onCancel={() => {
    // 취소 로직
  }}
  isSubmitting={false}
/>
```

### 페이지 예시

```tsx
'use client';

import { useState, useEffect } from 'react';
import { TodoList, TodoForm } from '@/components/todo';
import { Todo, CreateTodoInput } from '@/types/todo';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function TodoPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 할 일 목록 불러오기
  useEffect(() => {
    const fetchTodos = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/todos');
        const data = await response.json();
        setTodos(data);
      } catch (error) {
        console.error('할 일 목록 불러오기 오류:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTodos();
  }, []);

  // 할 일 추가
  const handleCreate = async (data: CreateTodoInput) => {
    try {
      setIsSubmitting(true);
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const newTodo = await response.json();
      setTodos((prev) => [newTodo, ...prev]);
      setIsDialogOpen(false);
    } catch (error) {
      console.error('할 일 생성 오류:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // 완료 상태 토글
  const handleToggleComplete = async (id: string, completed: boolean) => {
    try {
      await fetch(`/api/todos/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed }),
      });
      setTodos((prev) =>
        prev.map((todo) =>
          todo.id === id ? { ...todo, completed } : todo
        )
      );
    } catch (error) {
      console.error('완료 상태 업데이트 오류:', error);
    }
  };

  // 할 일 삭제
  const handleDelete = async (id: string) => {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    try {
      await fetch(`/api/todos/${id}`, { method: 'DELETE' });
      setTodos((prev) => prev.filter((todo) => todo.id !== id));
    } catch (error) {
      console.error('할 일 삭제 오류:', error);
    }
  };

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">할 일 관리</h1>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>새 할 일 추가</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>새 할 일 추가</DialogTitle>
            </DialogHeader>
            <TodoForm
              onSubmit={handleCreate}
              onCancel={() => setIsDialogOpen(false)}
              isSubmitting={isSubmitting}
            />
          </DialogContent>
        </Dialog>
      </div>

      <TodoList
        todos={todos}
        isLoading={isLoading}
        onToggleComplete={handleToggleComplete}
        onDelete={handleDelete}
      />
    </div>
  );
}
```

## 🎨 스타일링

모든 컴포넌트는 프로젝트의 스마트 블루 컬러 팔레트를 사용합니다:

- **Primary (블루)**: 메인 액션, 낮은 우선순위
- **Warning (앰버)**: 보통 우선순위
- **Destructive (로즈)**: 높은 우선순위, 삭제 버튼
- **Success (그린)**: 완료 상태

## 📝 타입 정의

```typescript
import { Todo, CreateTodoInput, UpdateTodoInput } from '@/types/todo';
```

자세한 타입 정의는 `types/todo.ts`를 참고하세요.

## ✨ 주요 특징

### 사용자 경험
- ✅ 로딩 스켈레톤 UI
- ✅ 빈 상태 안내
- ✅ 오류 상태 처리
- ✅ 마감일 지연 시각적 표시
- ✅ 완료된 할 일 스타일링

### 접근성
- ✅ 키보드 네비게이션 지원
- ✅ 스크린 리더 레이블 (sr-only)
- ✅ 명확한 포커스 상태
- ✅ 색상 대비 WCAG AA 준수

### 반응형
- ✅ 모바일/데스크탑 최적화
- ✅ 터치 친화적 UI
- ✅ 가변 레이아웃

## 🔧 커스터마이징

### 우선순위 색상 변경

`TodoCard.tsx`의 `getPriorityColor` 함수를 수정하세요:

```typescript
const getPriorityColor = (priority: Todo['priority']) => {
  switch (priority) {
    case 'high':
      return 'bg-destructive/10 text-destructive border-destructive/20';
    // ... 다른 우선순위
  }
};
```

### 카테고리 추가

`types/todo.ts`의 `TodoCategory` 타입을 수정하세요:

```typescript
export type TodoCategory = '업무' | '개인' | '학습' | '기타' | '운동' | '건강';
```

## 📚 관련 문서

- [PRD 문서](../../docs/PRD.md)
- [프로젝트 규칙](.cursor/rules/project-rules.mdc)
- [타입 정의](../../types/todo.ts)

