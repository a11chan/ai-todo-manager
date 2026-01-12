-- ============================================
-- AI 할 일 관리 서비스 - Supabase 스키마
-- ============================================
-- 작성일: 2026-01-04
-- 버전: 1.0.0
-- 설명: PRD 문서 기반 데이터베이스 스키마
-- ============================================

-- ============================================
-- 1. profiles 테이블 (사용자 프로필)
-- ============================================

-- 테이블 생성
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 테이블 코멘트
COMMENT ON TABLE public.profiles IS '사용자 프로필 정보 테이블';
COMMENT ON COLUMN public.profiles.id IS 'auth.users 테이블의 id 참조 (PK, FK)';
COMMENT ON COLUMN public.profiles.name IS '사용자 이름';
COMMENT ON COLUMN public.profiles.avatar_url IS '프로필 이미지 URL (선택사항)';
COMMENT ON COLUMN public.profiles.created_at IS '프로필 생성일';
COMMENT ON COLUMN public.profiles.updated_at IS '프로필 수정일';

-- RLS 활성화
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- RLS 정책: 모든 사용자가 조회 가능 (공개 프로필)
CREATE POLICY "profiles_select_policy"
ON public.profiles
FOR SELECT
USING (true);

-- RLS 정책: 본인 프로필만 생성 가능
CREATE POLICY "profiles_insert_policy"
ON public.profiles
FOR INSERT
WITH CHECK (auth.uid() = id);

-- RLS 정책: 본인 프로필만 수정 가능
CREATE POLICY "profiles_update_policy"
ON public.profiles
FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- RLS 정책: 본인 프로필만 삭제 가능
CREATE POLICY "profiles_delete_policy"
ON public.profiles
FOR DELETE
USING (auth.uid() = id);

-- 인덱스 생성 (조회 성능 향상)
CREATE INDEX IF NOT EXISTS profiles_id_idx ON public.profiles(id);
CREATE INDEX IF NOT EXISTS profiles_name_idx ON public.profiles(name);

-- updated_at 자동 업데이트 트리거 함수
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- updated_at 트리거 설정
CREATE TRIGGER profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- ============================================
-- 2. todos 테이블 (할 일)
-- ============================================

-- 우선순위 ENUM 타입 생성
DO $$ BEGIN
  CREATE TYPE todo_priority AS ENUM ('high', 'medium', 'low');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 테이블 생성
CREATE TABLE IF NOT EXISTS public.todos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  created_date TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  due_date TIMESTAMPTZ,
  priority todo_priority DEFAULT 'medium' NOT NULL,
  category TEXT[] DEFAULT '{}' NOT NULL,
  completed BOOLEAN DEFAULT false NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 테이블 코멘트
COMMENT ON TABLE public.todos IS '사용자별 할 일 관리 테이블';
COMMENT ON COLUMN public.todos.id IS '할 일 고유 ID (PK)';
COMMENT ON COLUMN public.todos.user_id IS '사용자 ID (FK to auth.users)';
COMMENT ON COLUMN public.todos.title IS '할 일 제목 (필수)';
COMMENT ON COLUMN public.todos.description IS '할 일 상세 설명 (선택)';
COMMENT ON COLUMN public.todos.created_date IS '생성일시';
COMMENT ON COLUMN public.todos.due_date IS '마감일시 (선택)';
COMMENT ON COLUMN public.todos.priority IS '우선순위 (high, medium, low)';
COMMENT ON COLUMN public.todos.category IS '카테고리 배열 (업무, 개인, 학습, 기타 등)';
COMMENT ON COLUMN public.todos.completed IS '완료 여부';
COMMENT ON COLUMN public.todos.updated_at IS '최종 수정일시 (자동 업데이트)';

-- RLS 활성화
ALTER TABLE public.todos ENABLE ROW LEVEL SECURITY;

-- RLS 정책: 본인의 할 일만 조회 가능
CREATE POLICY "todos_select_policy"
ON public.todos
FOR SELECT
USING (auth.uid() = user_id);

-- RLS 정책: 본인의 할 일만 생성 가능
CREATE POLICY "todos_insert_policy"
ON public.todos
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- RLS 정책: 본인의 할 일만 수정 가능
CREATE POLICY "todos_update_policy"
ON public.todos
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- RLS 정책: 본인의 할 일만 삭제 가능
CREATE POLICY "todos_delete_policy"
ON public.todos
FOR DELETE
USING (auth.uid() = user_id);

-- 인덱스 생성 (조회 및 정렬 성능 향상)
CREATE INDEX IF NOT EXISTS todos_user_id_idx ON public.todos(user_id);
CREATE INDEX IF NOT EXISTS todos_created_date_idx ON public.todos(created_date DESC);
CREATE INDEX IF NOT EXISTS todos_due_date_idx ON public.todos(due_date);
CREATE INDEX IF NOT EXISTS todos_priority_idx ON public.todos(priority);
CREATE INDEX IF NOT EXISTS todos_completed_idx ON public.todos(completed);
CREATE INDEX IF NOT EXISTS todos_category_idx ON public.todos USING GIN(category);

-- 복합 인덱스 (자주 사용되는 쿼리 최적화)
CREATE INDEX IF NOT EXISTS todos_user_completed_idx ON public.todos(user_id, completed);
CREATE INDEX IF NOT EXISTS todos_user_created_idx ON public.todos(user_id, created_date DESC);
CREATE INDEX IF NOT EXISTS todos_updated_at_idx ON public.todos(updated_at DESC);

-- ============================================
-- 3. 트리거 및 함수
-- ============================================

-- ============================================
-- 3.1 updated_at 자동 갱신 함수
-- ============================================

-- updated_at 컬럼을 현재 시각으로 자동 업데이트하는 함수
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION update_updated_at IS 'updated_at 컬럼을 현재 시각으로 자동 업데이트';

-- todos 테이블 updated_at 트리거
DROP TRIGGER IF EXISTS update_todos_updated_at ON public.todos;
CREATE TRIGGER update_todos_updated_at
  BEFORE UPDATE ON public.todos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ============================================
-- 3.2 회원가입 시 프로필 자동 생성
-- ============================================

-- 신규 사용자 회원가입 시 프로필 자동 생성 함수
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', '사용자'),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 트리거 설정: auth.users에 새 사용자 추가 시 프로필 생성
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- 4. 유틸리티 함수 (선택사항)
-- ============================================

-- 사용자의 할 일 통계 조회 함수
CREATE OR REPLACE FUNCTION public.get_todo_stats(user_uuid UUID)
RETURNS TABLE (
  total_count BIGINT,
  completed_count BIGINT,
  active_count BIGINT,
  overdue_count BIGINT,
  completion_rate NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::BIGINT AS total_count,
    COUNT(*) FILTER (WHERE completed = true)::BIGINT AS completed_count,
    COUNT(*) FILTER (WHERE completed = false)::BIGINT AS active_count,
    COUNT(*) FILTER (WHERE completed = false AND due_date < NOW())::BIGINT AS overdue_count,
    CASE
      WHEN COUNT(*) > 0 THEN
        ROUND((COUNT(*) FILTER (WHERE completed = true)::NUMERIC / COUNT(*)::NUMERIC) * 100, 2)
      ELSE 0
    END AS completion_rate
  FROM public.todos
  WHERE user_id = user_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 함수 코멘트
COMMENT ON FUNCTION public.get_todo_stats IS '특정 사용자의 할 일 통계 (전체, 완료, 진행 중, 지연, 완료율)';

-- ============================================
-- 6. 샘플 데이터 (개발/테스트용, 선택사항)
-- ============================================

-- 샘플 데이터는 필요시 주석 해제하여 사용
/*
-- 샘플 할 일 데이터 (실제 user_id는 auth.users에서 가져와야 함)
INSERT INTO public.todos (user_id, title, description, due_date, priority, category, completed)
VALUES
  (
    auth.uid(), -- 현재 로그인한 사용자
    '프로젝트 기획서 작성',
    '신규 프로젝트 기획서 초안 작성 및 검토',
    NOW() + INTERVAL '2 days',
    'high',
    ARRAY['업무'],
    false
  ),
  (
    auth.uid(),
    'TypeScript 강의 듣기',
    '유데미 TypeScript 마스터 클래스 섹션 3-5 완강',
    NOW() + INTERVAL '5 days',
    'medium',
    ARRAY['학습'],
    false
  );
*/

-- ============================================
-- 7. 실행 완료 메시지
-- ============================================

DO $$
BEGIN
  RAISE NOTICE '==================================';
  RAISE NOTICE 'Schema 생성이 완료되었습니다!';
  RAISE NOTICE '==================================';
  RAISE NOTICE '생성된 테이블:';
  RAISE NOTICE '  - public.profiles';
  RAISE NOTICE '  - public.todos';
  RAISE NOTICE '';
  RAISE NOTICE 'RLS 정책이 활성화되었습니다.';
  RAISE NOTICE '인덱스가 생성되었습니다.';
  RAISE NOTICE '트리거가 설정되었습니다.';
  RAISE NOTICE '';
  RAISE NOTICE '다음 단계:';
  RAISE NOTICE '  1. Supabase Dashboard에서 테이블 확인';
  RAISE NOTICE '  2. 회원가입 테스트';
  RAISE NOTICE '  3. 할 일 추가 테스트';
  RAISE NOTICE '==================================';
END $$;

