# API 유틸리티

Supabase와 통신하는 API 함수들을 모아둔 폴더입니다.

## 📦 todos.ts

할 일 관리를 위한 CRUD API 함수들을 제공합니다.

### 주요 함수

#### `fetchTodos()`

현재 로그인한 사용자의 모든 할 일을 조회합니다.

```typescript
import { fetchTodos } from '@/lib/api/todos';

const todos = await fetchTodos();
```

**특징:**
- RLS(Row Level Security)에 의해 자동으로 현재 사용자의 데이터만 조회
- 생성일 기준 내림차순 정렬

---

#### `createTodo(input)`

새로운 할 일을 생성합니다.

```typescript
import { createTodo } from '@/lib/api/todos';

const newTodo = await createTodo({
  title: '프로젝트 기획서 작성',
  description: '신규 프로젝트 기획서 초안 작성',
  due_date: '2026-01-10',
  priority: 'high',
  category: ['업무'],
});
```

**파라미터:**

```typescript
interface CreateTodoInput {
  title: string;
  description?: string;
  due_date?: string;
  priority: 'high' | 'medium' | 'low';
  category: string[];
}
```

**특징:**
- `user_id`는 자동으로 현재 사용자로 설정
- `completed`는 기본값 `false`
- `created_date`는 자동 생성

---

#### `updateTodo(id, input)`

기존 할 일을 수정합니다.

```typescript
import { updateTodo } from '@/lib/api/todos';

const updatedTodo = await updateTodo('todo-id', {
  title: '수정된 제목',
  priority: 'medium',
});
```

**특징:**
- 본인 소유의 할 일만 수정 가능 (RLS)
- `updated_at`는 자동 갱신
- 일부 필드만 전달해도 됨 (partial update)

---

#### `toggleTodoComplete(id, completed)`

할 일의 완료 상태를 변경합니다.

```typescript
import { toggleTodoComplete } from '@/lib/api/todos';

await toggleTodoComplete('todo-id', true); // 완료
await toggleTodoComplete('todo-id', false); // 미완료
```

**특징:**
- 빠른 완료/미완료 토글을 위한 전용 함수
- `updateTodo`보다 간단하고 직관적

---

#### `deleteTodo(id)`

할 일을 삭제합니다.

```typescript
import { deleteTodo } from '@/lib/api/todos';

await deleteTodo('todo-id');
```

**특징:**
- 본인 소유의 할 일만 삭제 가능 (RLS)
- 소프트 삭제가 아닌 실제 삭제

---

#### `fetchFilteredTodos(options)`

검색, 필터, 정렬이 적용된 할 일 목록을 조회합니다.

```typescript
import { fetchFilteredTodos } from '@/lib/api/todos';

const todos = await fetchFilteredTodos({
  searchQuery: '프로젝트',
  statusFilter: 'active',
  priorityFilter: 'high',
  categoryFilter: ['업무'],
  sortBy: 'dueDate',
});
```

**옵션:**

```typescript
interface FetchFilteredTodosOptions {
  searchQuery?: string;           // 제목 또는 설명 검색
  statusFilter?: 'all' | 'active' | 'completed' | 'overdue';
  priorityFilter?: 'high' | 'medium' | 'low' | 'all';
  categoryFilter?: string[];      // 카테고리 배열
  sortBy?: 'priority' | 'dueDate' | 'createdDate' | 'title';
}
```

**특징:**
- 서버 측 필터링 + 클라이언트 측 필터링 조합
- 검색, 우선순위, 카테고리는 Supabase 쿼리로 처리
- 상태 필터는 클라이언트에서 처리 (날짜 비교 필요)

---

## 에러 처리

모든 함수는 다음과 같은 에러를 throw할 수 있습니다:

### 인증 오류

```typescript
try {
  await createTodo({ ... });
} catch (error) {
  // "로그인이 필요합니다."
}
```

### 권한 오류

```typescript
try {
  await updateTodo('other-user-todo-id', { ... });
} catch (error) {
  // "본인의 할 일만 수정할 수 있습니다."
}
```

### 네트워크 오류

```typescript
try {
  await fetchTodos();
} catch (error) {
  // "할 일을 불러오는 데 실패했습니다."
}
```

## 사용 예시

### React 컴포넌트에서 사용

```typescript
'use client';

import { useState, useEffect } from 'react';
import { fetchTodos, createTodo, deleteTodo } from '@/lib/api/todos';
import { toast } from 'sonner';

export const TodoPage = () => {
  const [todos, setTodos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // 초기 데이터 로드
  useEffect(() => {
    const loadTodos = async () => {
      try {
        const data = await fetchTodos();
        setTodos(data);
      } catch (error) {
        toast.error('할 일을 불러오는 데 실패했습니다.');
      } finally {
        setIsLoading(false);
      }
    };

    loadTodos();
  }, []);

  // 할 일 추가
  const handleCreate = async (input) => {
    try {
      const newTodo = await createTodo(input);
      setTodos([newTodo, ...todos]);
      toast.success('할 일이 추가되었습니다.');
    } catch (error) {
      toast.error('할 일을 추가하는 데 실패했습니다.');
    }
  };

  // 할 일 삭제
  const handleDelete = async (id) => {
    try {
      await deleteTodo(id);
      setTodos(todos.filter(t => t.id !== id));
      toast.success('할 일이 삭제되었습니다.');
    } catch (error) {
      toast.error('할 일을 삭제하는 데 실패했습니다.');
    }
  };

  return (
    <div>
      {isLoading ? (
        <div>로딩 중...</div>
      ) : (
        <ul>
          {todos.map(todo => (
            <li key={todo.id}>
              {todo.title}
              <button onClick={() => handleDelete(todo.id)}>삭제</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
```

## RLS (Row Level Security)

모든 API 함수는 Supabase의 RLS 정책에 따라 작동합니다:

```sql
-- 조회: 본인 데이터만
CREATE POLICY "사용자는 자신의 할 일만 조회 가능"
ON public.todos FOR SELECT
USING (auth.uid() = user_id);

-- 생성: 본인 데이터만
CREATE POLICY "사용자는 자신의 할 일만 추가 가능"
ON public.todos FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- 수정: 본인 데이터만
CREATE POLICY "사용자는 자신의 할 일만 수정 가능"
ON public.todos FOR UPDATE
USING (auth.uid() = user_id);

-- 삭제: 본인 데이터만
CREATE POLICY "사용자는 자신의 할 일만 삭제 가능"
ON public.todos FOR DELETE
USING (auth.uid() = user_id);
```

**장점:**
- 서버 측에서 자동으로 보안 처리
- 클라이언트 코드에서 별도의 권한 체크 불필요
- SQL Injection 등의 보안 위협 방어

## 성능 최적화

### 1. 인덱스 활용

```sql
-- user_id에 인덱스 (빠른 조회)
CREATE INDEX idx_todos_user_id ON public.todos(user_id);

-- created_date에 인덱스 (정렬 최적화)
CREATE INDEX idx_todos_created_date ON public.todos(created_date DESC);

-- due_date에 인덱스 (마감일 정렬)
CREATE INDEX idx_todos_due_date ON public.todos(due_date ASC NULLS LAST);
```

### 2. 선택적 필드 조회

필요한 필드만 선택하여 조회:

```typescript
const { data } = await supabase
  .from('todos')
  .select('id, title, completed') // 필요한 필드만
  .order('created_date', { ascending: false });
```

### 3. 페이지네이션

대량의 데이터는 페이지네이션 사용:

```typescript
const { data } = await supabase
  .from('todos')
  .select('*')
  .range(0, 9) // 첫 10개
  .order('created_date', { ascending: false });
```

## 관련 문서

- [Supabase Client](../supabase/README.md)
- [Types](../../types/todo.ts)
- [Schema](../../supabase/schema.sql)

---

**업데이트**: 2026-01-04  
**버전**: 1.0.0

