-- ============================================
-- 마이그레이션: todos 테이블에 updated_at 컬럼 추가
-- ============================================
-- 이 파일은 기존 테이블에 updated_at 컬럼을 추가하기 위한 마이그레이션 스크립트입니다.
-- 새로 데이터베이스를 생성하는 경우에는 schema.sql을 사용하세요.

-- ============================================
-- 1. updated_at 컬럼 추가
-- ============================================

-- todos 테이블에 updated_at 컬럼 추가 (이미 있다면 무시)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'todos' 
    AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE public.todos 
    ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL;
    
    RAISE NOTICE 'updated_at 컬럼이 추가되었습니다.';
  ELSE
    RAISE NOTICE 'updated_at 컬럼이 이미 존재합니다.';
  END IF;
END $$;

-- 컬럼 코멘트 추가
COMMENT ON COLUMN public.todos.updated_at IS '최종 수정일시 (자동 업데이트)';

-- ============================================
-- 2. 기존 데이터의 updated_at 초기화
-- ============================================

-- 기존 데이터의 updated_at을 created_date로 설정
UPDATE public.todos
SET updated_at = created_date
WHERE updated_at IS NULL OR updated_at < created_date;

DO $$
BEGIN
  RAISE NOTICE '기존 데이터의 updated_at이 초기화되었습니다.';
END $$;

-- ============================================
-- 3. updated_at 자동 갱신 함수 생성
-- ============================================

-- 함수가 이미 있다면 재생성
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION update_updated_at IS 'updated_at 컬럼을 현재 시각으로 자동 업데이트';

DO $$
BEGIN
  RAISE NOTICE 'update_updated_at 함수가 생성되었습니다.';
END $$;

-- ============================================
-- 4. 트리거 생성
-- ============================================

-- 기존 트리거 삭제 (있다면)
DROP TRIGGER IF EXISTS update_todos_updated_at ON public.todos;

-- 새 트리거 생성
CREATE TRIGGER update_todos_updated_at
  BEFORE UPDATE ON public.todos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

DO $$
BEGIN
  RAISE NOTICE 'update_todos_updated_at 트리거가 생성되었습니다.';
END $$;

-- ============================================
-- 5. 인덱스 추가 (성능 최적화)
-- ============================================

-- updated_at 인덱스 추가 (이미 있다면 무시)
CREATE INDEX IF NOT EXISTS idx_todos_updated_at 
ON public.todos(updated_at DESC);

DO $$
BEGIN
  RAISE NOTICE 'updated_at 인덱스가 생성되었습니다.';
END $$;

-- ============================================
-- 6. 완료 메시지
-- ============================================

DO $$
BEGIN
  RAISE NOTICE '==================================';
  RAISE NOTICE '마이그레이션이 완료되었습니다!';
  RAISE NOTICE '==================================';
  RAISE NOTICE '변경 사항:';
  RAISE NOTICE '  ✓ todos 테이블에 updated_at 컬럼 추가';
  RAISE NOTICE '  ✓ update_updated_at 함수 생성';
  RAISE NOTICE '  ✓ update_todos_updated_at 트리거 생성';
  RAISE NOTICE '  ✓ updated_at 인덱스 생성';
  RAISE NOTICE '';
  RAISE NOTICE '이제 할 일을 수정하면 updated_at이 자동으로 갱신됩니다.';
  RAISE NOTICE '==================================';
END $$;

