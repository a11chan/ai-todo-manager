# 데이터베이스 마이그레이션 가이드

기존 데이터베이스에 `updated_at` 컬럼을 추가하는 방법입니다.

## 🚨 중요

이 가이드는 **이미 `schema.sql`을 실행하여 데이터베이스를 생성한 경우**에만 필요합니다.

새로 프로젝트를 시작하는 경우에는 업데이트된 `schema.sql`을 실행하면 됩니다.

---

## 📋 마이그레이션이 필요한 경우

다음 오류가 발생하면 마이그레이션이 필요합니다:

```json
{
  "code": "PGRST204",
  "message": "Could not find the 'updated_at' column of 'todos' in the schema cache"
}
```

---

## 🔧 마이그레이션 방법

### 옵션 1: 마이그레이션 스크립트 실행 (권장)

1. **Supabase Dashboard 접속**
   - [https://app.supabase.com/](https://app.supabase.com/)
   - 프로젝트 선택

2. **SQL Editor 열기**
   - 좌측 메뉴 → `SQL Editor` 클릭
   - `New query` 버튼 클릭

3. **마이그레이션 스크립트 실행**
   
   **옵션 A: 간단한 버전 (권장)**
   - `supabase/migration_add_updated_at_simple.sql` 파일 내용 복사
   - SQL Editor에 붙여넣기
   - `Run` 버튼 클릭
   
   **옵션 B: 상세 버전**
   - `supabase/migration_add_updated_at.sql` 파일 내용 복사
   - SQL Editor에 붙여넣기
   - `Run` 버튼 클릭

4. **결과 확인**
   
   성공 시 다음 메시지가 표시됩니다:
   ```
   Migration completed successfully! updated_at column added to todos table.
   ```
   
   또는:
   ```
   ==================================
   마이그레이션이 완료되었습니다!
   ==================================
   변경 사항:
     ✓ todos 테이블에 updated_at 컬럼 추가
     ✓ update_updated_at 함수 생성
     ✓ update_todos_updated_at 트리거 생성
     ✓ updated_at 인덱스 생성
   
   이제 할 일을 수정하면 updated_at이 자동으로 갱신됩니다.
   ==================================
   ```

---

### 옵션 2: 수동 실행

#### 1단계: updated_at 컬럼 추가

```sql
-- todos 테이블에 updated_at 컬럼 추가
ALTER TABLE public.todos 
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL;

-- 컬럼 코멘트 추가
COMMENT ON COLUMN public.todos.updated_at IS '최종 수정일시 (자동 업데이트)';
```

#### 2단계: 기존 데이터 초기화

```sql
-- 기존 데이터의 updated_at을 created_date로 설정
UPDATE public.todos
SET updated_at = created_date
WHERE updated_at IS NULL OR updated_at < created_date;
```

#### 3단계: 자동 갱신 함수 생성

```sql
-- updated_at 자동 갱신 함수
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION update_updated_at IS 'updated_at 컬럼을 현재 시각으로 자동 업데이트';
```

#### 4단계: 트리거 생성

```sql
-- 기존 트리거 삭제 (있다면)
DROP TRIGGER IF EXISTS update_todos_updated_at ON public.todos;

-- 새 트리거 생성
CREATE TRIGGER update_todos_updated_at
  BEFORE UPDATE ON public.todos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
```

#### 5단계: 인덱스 추가 (선택사항, 성능 최적화)

```sql
-- updated_at 인덱스 추가
CREATE INDEX IF NOT EXISTS idx_todos_updated_at 
ON public.todos(updated_at DESC);
```

---

### 옵션 3: 테이블 재생성 (데이터 손실 주의!)

**⚠️ 주의:** 이 방법은 todos 테이블의 모든 데이터를 삭제합니다!

테스트 데이터만 있고 중요한 데이터가 없다면 이 방법이 가장 간단합니다.

```sql
-- 1. todos 테이블 삭제
DROP TABLE IF EXISTS public.todos CASCADE;

-- 2. 업데이트된 schema.sql 전체 재실행
-- (SQL Editor에서 schema.sql 내용 붙여넣고 실행)
```

---

## ✅ 마이그레이션 확인

### 1. 컬럼 확인

```sql
-- todos 테이블의 모든 컬럼 확인
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'todos'
ORDER BY ordinal_position;
```

**예상 결과:**

| column_name | data_type | is_nullable | column_default |
|------------|-----------|-------------|----------------|
| id | uuid | NO | gen_random_uuid() |
| user_id | uuid | NO | NULL |
| title | text | NO | NULL |
| description | text | YES | NULL |
| created_date | timestamp with time zone | NO | now() |
| due_date | timestamp with time zone | YES | NULL |
| priority | USER-DEFINED | NO | 'medium'::todo_priority |
| category | ARRAY | NO | '{}'::text[] |
| completed | boolean | NO | false |
| **updated_at** | **timestamp with time zone** | **NO** | **now()** |

### 2. 트리거 확인

```sql
-- todos 테이블의 트리거 확인
SELECT trigger_name, event_manipulation, action_statement
FROM information_schema.triggers
WHERE event_object_table = 'todos'
AND trigger_schema = 'public';
```

**예상 결과:**

| trigger_name | event_manipulation | action_statement |
|-------------|-------------------|------------------|
| update_todos_updated_at | UPDATE | EXECUTE FUNCTION update_updated_at() |

### 3. 인덱스 확인

```sql
-- todos 테이블의 인덱스 확인
SELECT indexname, indexdef
FROM pg_indexes
WHERE schemaname = 'public' AND tablename = 'todos'
ORDER BY indexname;
```

`idx_todos_updated_at` 인덱스가 있어야 합니다.

### 4. 동작 테스트

```sql
-- 테스트 할 일 생성
INSERT INTO public.todos (user_id, title, priority, category)
VALUES (auth.uid(), '테스트 할 일', 'high', ARRAY['테스트']);

-- 생성된 할 일의 updated_at 확인
SELECT id, title, created_date, updated_at
FROM public.todos
WHERE user_id = auth.uid()
ORDER BY created_date DESC
LIMIT 1;

-- created_date와 updated_at이 같아야 함

-- 할 일 수정
UPDATE public.todos
SET title = '수정된 할 일'
WHERE user_id = auth.uid() AND title = '테스트 할 일';

-- 수정 후 updated_at 확인
SELECT id, title, created_date, updated_at
FROM public.todos
WHERE user_id = auth.uid() AND title = '수정된 할 일';

-- updated_at이 created_date보다 나중이어야 함

-- 테스트 데이터 삭제
DELETE FROM public.todos
WHERE user_id = auth.uid() AND title = '수정된 할 일';
```

---

## 🐛 문제 해결

### "syntax error at or near RAISE" 오류

```
ERROR: 42601: syntax error at or near "RAISE"
```

**원인:** `RAISE` 문은 DO 블록 내에서만 사용 가능

**해결:**
- `supabase/migration_add_updated_at_simple.sql` 사용 (RAISE 문 없음)
- 또는 수정된 `supabase/migration_add_updated_at.sql` 재실행

### "column already exists" 오류

```sql
ERROR: column "updated_at" of relation "todos" already exists
```

**해결:** 컬럼이 이미 추가되어 있습니다. 다음 단계로 진행하세요.

### 트리거가 작동하지 않음

```sql
-- 트리거 재생성
DROP TRIGGER IF EXISTS update_todos_updated_at ON public.todos;
CREATE TRIGGER update_todos_updated_at
  BEFORE UPDATE ON public.todos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
```

### updated_at이 갱신되지 않음

1. **트리거 확인:**
   ```sql
   SELECT * FROM information_schema.triggers 
   WHERE event_object_table = 'todos';
   ```

2. **함수 확인:**
   ```sql
   SELECT routine_name, routine_definition
   FROM information_schema.routines
   WHERE routine_name = 'update_updated_at';
   ```

3. **수동 테스트:**
   ```sql
   UPDATE public.todos
   SET title = title || ' (수정)'
   WHERE user_id = auth.uid()
   LIMIT 1;
   
   -- updated_at이 갱신되었는지 확인
   SELECT title, updated_at FROM public.todos
   WHERE user_id = auth.uid()
   ORDER BY updated_at DESC
   LIMIT 1;
   ```

---

## 📚 관련 파일

- **마이그레이션 스크립트:** `supabase/migration_add_updated_at.sql`
- **업데이트된 스키마:** `supabase/schema.sql`
- **타입 정의:** `types/todo.ts`
- **API 함수:** `lib/api/todos.ts`

---

## 🔄 롤백 (되돌리기)

마이그레이션을 되돌려야 하는 경우:

```sql
-- 1. 트리거 삭제
DROP TRIGGER IF EXISTS update_todos_updated_at ON public.todos;

-- 2. 함수 삭제 (주의: 다른 테이블도 사용 중일 수 있음)
DROP FUNCTION IF EXISTS update_updated_at();

-- 3. 인덱스 삭제
DROP INDEX IF EXISTS idx_todos_updated_at;

-- 4. 컬럼 삭제 (주의: 데이터 손실!)
ALTER TABLE public.todos DROP COLUMN IF EXISTS updated_at;
```

---

**업데이트**: 2026-01-04  
**버전**: 1.0.0

