# Supabase 설정 가이드

AI 할 일 관리 서비스를 위한 Supabase 데이터베이스 설정 가이드입니다.

## 📋 준비사항

- [Supabase](https://supabase.com/) 계정
- 프로젝트 생성 완료
- 환경 변수 설정 완료 (`.env.local`)

## 🗄️ 데이터베이스 설정

### 1단계: 스키마 생성

`supabase/schema.sql` 파일을 Supabase SQL Editor에 복사하여 실행합니다.

**포함 내용:**
- `profiles` 테이블 생성 (사용자 프로필)
- `todos` 테이블 생성 (할 일)
- RLS 정책 설정 (보안)
- 트리거 및 함수 (자동화)
- 외래 키 제약조건

**실행 방법:**

1. [Supabase Dashboard](https://app.supabase.com/) 접속
2. 프로젝트 선택
3. 좌측 메뉴에서 `SQL Editor` 클릭
4. `New query` 클릭
5. `supabase/schema.sql` 내용 복사 후 붙여넣기
6. `Run` 버튼 클릭

### 2단계: 인덱스 생성 (성능 최적화)

`supabase/indexes.sql` 파일을 Supabase SQL Editor에 복사하여 실행합니다.

**포함 내용:**
- 기본 인덱스 (user_id, created_date, due_date)
- 복합 인덱스 (자주 사용되는 조합)
- 텍스트 검색 인덱스 (pg_trgm)
- GIN 인덱스 (배열 검색)

**실행 방법:**

1. SQL Editor에서 `New query` 클릭
2. `supabase/indexes.sql` 내용 복사 후 붙여넣기
3. `Run` 버튼 클릭

**참고:** 인덱스는 선택사항이지만, 성능 향상을 위해 권장합니다.

## ✅ 설정 확인

### 1. 테이블 확인

**Table Editor에서 확인:**

1. 좌측 메뉴에서 `Table Editor` 클릭
2. 다음 테이블이 보이는지 확인:
   - `profiles`
   - `todos`

### 2. RLS 정책 확인

**Authentication → Policies에서 확인:**

1. 좌측 메뉴에서 `Authentication` → `Policies` 클릭
2. `todos` 테이블의 정책 확인:
   - ✅ "사용자는 자신의 할 일만 조회 가능" (SELECT)
   - ✅ "사용자는 자신의 할 일만 추가 가능" (INSERT)
   - ✅ "사용자는 자신의 할 일만 수정 가능" (UPDATE)
   - ✅ "사용자는 자신의 할 일만 삭제 가능" (DELETE)

### 3. 인덱스 확인

**SQL Editor에서 실행:**

```sql
SELECT 
  tablename,
  indexname
FROM pg_indexes
WHERE schemaname = 'public' AND tablename IN ('todos', 'profiles')
ORDER BY tablename, indexname;
```

**예상 결과:**

```
tablename | indexname
----------|---------------------------
profiles  | profiles_pkey
profiles  | idx_profiles_name
profiles  | idx_profiles_created_at
todos     | todos_pkey
todos     | idx_todos_user_id
todos     | idx_todos_created_date
todos     | idx_todos_due_date
todos     | idx_todos_completed
todos     | idx_todos_priority
todos     | idx_todos_category
todos     | idx_todos_user_completed
todos     | idx_todos_user_created
todos     | idx_todos_title_trgm
todos     | idx_todos_description_trgm
```

## 🧪 테스트 데이터 삽입

개발 및 테스트를 위한 샘플 데이터를 삽입할 수 있습니다.

### 회원가입

1. 앱에서 회원가입 (`/signup`)
2. 이메일 확인 (개발 중에는 비활성화 권장)

### 테스트 할 일 추가

SQL Editor에서 실행:

```sql
-- 현재 사용자 ID 확인
SELECT id, email FROM auth.users;

-- 테스트 할 일 추가 (user_id를 본인의 ID로 변경)
INSERT INTO public.todos (user_id, title, description, due_date, priority, category, completed)
VALUES
  ('your-user-id', '프로젝트 기획서 작성', '신규 프로젝트 기획서 초안 작성 및 검토', NOW() + INTERVAL '2 days', 'high', ARRAY['업무'], false),
  ('your-user-id', 'TypeScript 강의 듣기', '유데미 TypeScript 마스터 클래스 섹션 3-5 완강', NOW() + INTERVAL '5 days', 'medium', ARRAY['학습'], false),
  ('your-user-id', '운동하기', '헬스장에서 1시간 운동', NOW(), 'low', ARRAY['개인'], false);
```

## 🔒 보안 설정

### RLS 활성화 확인

```sql
-- todos 테이블 RLS 상태 확인
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' AND tablename = 'todos';

-- 결과: rowsecurity = true 여야 함
```

RLS가 비활성화되어 있다면:

```sql
ALTER TABLE public.todos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
```

### 이메일 확인 설정

개발 중에는 이메일 확인을 비활성화하는 것이 편리합니다.

**설정 방법:**

1. Authentication → Settings
2. "Enable email confirmations" 체크 해제
3. Save

**주의:** 프로덕션 환경에서는 반드시 활성화해야 합니다!

## 📊 데이터 확인

### 현재 사용자의 할 일 조회

```sql
SELECT 
  id,
  title,
  priority,
  completed,
  created_date
FROM public.todos
WHERE user_id = auth.uid()
ORDER BY created_date DESC;
```

### 사용자 프로필 조회

```sql
SELECT 
  p.id,
  p.name,
  p.created_at,
  u.email
FROM public.profiles p
JOIN auth.users u ON p.id = u.id;
```

### 통계 조회

```sql
-- 할 일 통계
SELECT
  (SELECT COUNT(*) FROM public.todos WHERE user_id = auth.uid()) AS total,
  (SELECT COUNT(*) FROM public.todos WHERE user_id = auth.uid() AND completed = false) AS active,
  (SELECT COUNT(*) FROM public.todos WHERE user_id = auth.uid() AND completed = true) AS completed;
```

## 🛠️ 문제 해결

### "permission denied for table todos"

**원인:** RLS 정책이 제대로 설정되지 않음

**해결:**

```sql
-- RLS 활성화
ALTER TABLE public.todos ENABLE ROW LEVEL SECURITY;

-- 정책 재생성
DROP POLICY IF EXISTS "사용자는 자신의 할 일만 조회 가능" ON public.todos;

CREATE POLICY "사용자는 자신의 할 일만 조회 가능"
ON public.todos FOR SELECT
USING (auth.uid() = user_id);
```

### "column 'updated_at' does not exist"

**원인:** 트리거가 실행되지 않음

**해결:**

```sql
-- 트리거 확인
SELECT * FROM pg_trigger WHERE tgname LIKE '%todos%';

-- 트리거 재생성
DROP TRIGGER IF EXISTS update_todos_updated_at ON public.todos;

CREATE TRIGGER update_todos_updated_at
  BEFORE UPDATE ON public.todos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();
```

### 인덱스 생성 실패

**원인:** pg_trgm 확장이 설치되지 않음

**해결:**

```sql
-- pg_trgm 확장 활성화
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 인덱스 재생성
CREATE INDEX idx_todos_title_trgm 
ON public.todos USING GIN(title gin_trgm_ops);
```

## 🚀 성능 모니터링

### 쿼리 성능 확인

```sql
-- 느린 쿼리 조회
SELECT 
  query,
  calls,
  total_time,
  mean_time
FROM pg_stat_statements
ORDER BY mean_time DESC
LIMIT 10;
```

### 인덱스 사용 통계

```sql
-- 인덱스 사용 빈도
SELECT
  schemaname,
  tablename,
  indexname,
  idx_scan AS scans,
  idx_tup_read AS tuples_read
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_scan DESC;
```

### 테이블 크기 확인

```sql
-- 테이블 및 인덱스 크기
SELECT
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS total_size,
  pg_size_pretty(pg_relation_size(schemaname||'.'||tablename)) AS table_size,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename) - pg_relation_size(schemaname||'.'||tablename)) AS indexes_size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

## 📚 관련 문서

- [Schema SQL](../supabase/schema.sql)
- [Indexes SQL](../supabase/indexes.sql)
- [Supabase 클라이언트 가이드](../lib/supabase/README.md)
- [API 함수 가이드](../lib/api/README.md)
- [PRD](./PRD.md)

---

**업데이트**: 2026-01-04  
**버전**: 1.0.0

