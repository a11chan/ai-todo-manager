# Supabase 스키마 설정 가이드

PRD 문서를 기반으로 작성된 Supabase 데이터베이스 스키마입니다.

## 📋 목차

1. [스키마 개요](#스키마-개요)
2. [실행 방법](#실행-방법)
3. [테이블 구조](#테이블-구조)
4. [RLS 정책](#rls-정책)
5. [트리거 및 함수](#트리거-및-함수)
6. [테스트 방법](#테스트-방법)

## 🗂 스키마 개요

### 생성되는 테이블

1. **`public.profiles`** - 사용자 프로필 정보
2. **`public.todos`** - 할 일 관리

### 주요 기능

- ✅ RLS (Row Level Security) 활성화
- ✅ 보안 정책 자동 적용
- ✅ 회원가입 시 프로필 자동 생성
- ✅ 성능 최적화 인덱스
- ✅ 통계 조회 함수

## 🚀 실행 방법

### 방법 1: Supabase Dashboard (권장)

1. **Supabase 프로젝트 접속**
   - https://supabase.com/dashboard
   - 프로젝트 선택

2. **SQL Editor 열기**
   - 좌측 메뉴 → "SQL Editor" 클릭
   - "New Query" 버튼 클릭

3. **SQL 파일 내용 붙여넣기**
   - `supabase/schema.sql` 파일의 전체 내용 복사
   - SQL Editor에 붙여넣기

4. **실행**
   - "Run" 버튼 클릭 또는 `Ctrl/Cmd + Enter`
   - 성공 메시지 확인

### 방법 2: Supabase CLI

```bash
# Supabase CLI 설치 (필요시)
npm install -g supabase

# 프로젝트 연결
supabase link --project-ref your-project-id

# 스키마 적용
supabase db push

# 또는 직접 실행
supabase db execute -f supabase/schema.sql
```

## 📊 테이블 구조

### 1. profiles 테이블

사용자 프로필 정보를 저장합니다.

| 컬럼명 | 타입 | NULL | 기본값 | 설명 |
|--------|------|------|--------|------|
| `id` | UUID | NO | - | PK, auth.users.id 참조 |
| `name` | TEXT | NO | - | 사용자 이름 |
| `avatar_url` | TEXT | YES | NULL | 프로필 이미지 URL |
| `created_at` | TIMESTAMPTZ | NO | NOW() | 생성일시 |
| `updated_at` | TIMESTAMPTZ | NO | NOW() | 수정일시 |

**관계:**
- `auth.users.id` ← 1:1 → `profiles.id`

**인덱스:**
- `profiles_id_idx` (id)
- `profiles_name_idx` (name)

### 2. todos 테이블

사용자별 할 일을 관리합니다.

| 컬럼명 | 타입 | NULL | 기본값 | 설명 |
|--------|------|------|--------|------|
| `id` | UUID | NO | gen_random_uuid() | PK, 할 일 고유 ID |
| `user_id` | UUID | NO | - | FK, auth.users.id 참조 |
| `title` | TEXT | NO | - | 할 일 제목 |
| `description` | TEXT | YES | NULL | 상세 설명 |
| `created_date` | TIMESTAMPTZ | NO | NOW() | 생성일시 |
| `due_date` | TIMESTAMPTZ | YES | NULL | 마감일시 |
| `priority` | todo_priority | NO | 'medium' | 우선순위 (high/medium/low) |
| `category` | TEXT[] | NO | '{}' | 카테고리 배열 |
| `completed` | BOOLEAN | NO | false | 완료 여부 |

**관계:**
- `auth.users.id` ← 1:N → `todos.user_id`

**인덱스:**
- `todos_user_id_idx` (user_id)
- `todos_created_date_idx` (created_date DESC)
- `todos_due_date_idx` (due_date)
- `todos_priority_idx` (priority)
- `todos_completed_idx` (completed)
- `todos_category_idx` (category) - GIN 인덱스
- `todos_user_completed_idx` (user_id, completed) - 복합
- `todos_user_created_idx` (user_id, created_date DESC) - 복합

## 🔒 RLS 정책

### profiles 테이블

| 정책 이름 | 작업 | 조건 | 설명 |
|-----------|------|------|------|
| `profiles_select_policy` | SELECT | `true` | 모든 사용자 조회 가능 |
| `profiles_insert_policy` | INSERT | `auth.uid() = id` | 본인 프로필만 생성 |
| `profiles_update_policy` | UPDATE | `auth.uid() = id` | 본인 프로필만 수정 |
| `profiles_delete_policy` | DELETE | `auth.uid() = id` | 본인 프로필만 삭제 |

### todos 테이블

| 정책 이름 | 작업 | 조건 | 설명 |
|-----------|------|------|------|
| `todos_select_policy` | SELECT | `auth.uid() = user_id` | 본인의 할 일만 조회 |
| `todos_insert_policy` | INSERT | `auth.uid() = user_id` | 본인의 할 일만 생성 |
| `todos_update_policy` | UPDATE | `auth.uid() = user_id` | 본인의 할 일만 수정 |
| `todos_delete_policy` | DELETE | `auth.uid() = user_id` | 본인의 할 일만 삭제 |

## ⚙️ 트리거 및 함수

### 1. handle_updated_at()

`profiles` 테이블의 `updated_at` 컬럼을 자동으로 업데이트합니다.

```sql
-- 자동 실행됨 (트리거)
UPDATE profiles SET name = '새 이름' WHERE id = auth.uid();
-- updated_at이 자동으로 현재 시각으로 변경됨
```

### 2. handle_new_user()

회원가입 시 `profiles` 테이블에 프로필을 자동으로 생성합니다.

```typescript
// 회원가입
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password123',
  options: {
    data: {
      name: '홍길동',
      avatar_url: 'https://example.com/avatar.jpg',
    },
  },
});

// profiles 테이블에 자동으로 레코드 생성됨
// - id: 사용자 UUID
// - name: '홍길동' (또는 기본값 '사용자')
// - avatar_url: 'https://example.com/avatar.jpg'
```

### 3. get_todo_stats(user_uuid)

특정 사용자의 할 일 통계를 조회합니다.

```sql
-- 사용 예시
SELECT * FROM get_todo_stats(auth.uid());
```

**반환 값:**
```json
{
  "total_count": 10,
  "completed_count": 7,
  "active_count": 3,
  "overdue_count": 1,
  "completion_rate": 70.00
}
```

## ✅ 테스트 방법

### 1. 테이블 생성 확인

```sql
-- Supabase SQL Editor에서 실행
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('profiles', 'todos');
```

**예상 결과:**
```
profiles
todos
```

### 2. RLS 활성화 확인

```sql
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename IN ('profiles', 'todos');
```

**예상 결과:**
```
profiles | true
todos    | true
```

### 3. 회원가입 테스트

```typescript
// Next.js 앱에서 실행
import { createClient } from '@/lib/supabase/client';

const supabase = createClient();

const { data, error } = await supabase.auth.signUp({
  email: 'test@example.com',
  password: 'Test1234!',
  options: {
    data: {
      name: '테스트 사용자',
    },
  },
});

// profiles 테이블 확인
const { data: profile } = await supabase
  .from('profiles')
  .select('*')
  .single();

console.log(profile); // { id: '...', name: '테스트 사용자', ... }
```

### 4. 할 일 CRUD 테스트

```typescript
// 할 일 생성
const { data: todo, error } = await supabase
  .from('todos')
  .insert([
    {
      title: '테스트 할 일',
      description: '설명',
      priority: 'high',
      category: ['업무'],
    },
  ])
  .select()
  .single();

// 할 일 조회
const { data: todos } = await supabase
  .from('todos')
  .select('*')
  .order('created_date', { ascending: false });

// 할 일 수정
const { error: updateError } = await supabase
  .from('todos')
  .update({ completed: true })
  .eq('id', todo.id);

// 할 일 삭제
const { error: deleteError } = await supabase
  .from('todos')
  .delete()
  .eq('id', todo.id);
```

### 5. 통계 함수 테스트

```sql
-- SQL Editor에서 실행
SELECT * FROM get_todo_stats(auth.uid());
```

## 🔧 문제 해결

### 오류: "permission denied for schema public"

**원인:** 권한 부족

**해결:**
```sql
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
```

### 오류: "relation already exists"

**원인:** 테이블이 이미 존재함

**해결:**
```sql
-- 기존 테이블 삭제 후 재생성
DROP TABLE IF EXISTS public.todos CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TYPE IF EXISTS todo_priority CASCADE;

-- schema.sql 다시 실행
```

### RLS 정책이 작동하지 않음

**확인 사항:**
1. RLS가 활성화되어 있는지 확인
2. 사용자가 로그인되어 있는지 확인 (`auth.uid()`가 NULL이 아님)
3. 정책 조건이 올바른지 확인

```sql
-- 정책 확인
SELECT * FROM pg_policies WHERE tablename IN ('profiles', 'todos');
```

## 📚 추가 자료

- [Supabase 공식 문서](https://supabase.com/docs)
- [RLS 가이드](https://supabase.com/docs/guides/auth/row-level-security)
- [PostgreSQL 문서](https://www.postgresql.org/docs/)

## 🎯 다음 단계

1. ✅ 스키마 실행 완료
2. 🔄 회원가입/로그인 연동
3. 🔄 할 일 CRUD 구현
4. 🔄 AI 기능 추가
5. 🔄 실시간 동기화 구현

---

**작성일:** 2026-01-04  
**버전:** 1.0.0

