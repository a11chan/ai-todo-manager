-- ============================================
-- 간단한 마이그레이션: todos 테이블에 updated_at 컬럼 추가
-- ============================================
-- RAISE NOTICE 없이 핵심 기능만 포함한 버전

-- ============================================
-- 1. updated_at 컬럼 추가
-- ============================================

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
  END IF;
END $$;

COMMENT ON COLUMN public.todos.updated_at IS '최종 수정일시 (자동 업데이트)';

-- ============================================
-- 2. 기존 데이터 초기화
-- ============================================

UPDATE public.todos
SET updated_at = created_date
WHERE updated_at IS NULL OR updated_at < created_date;

-- ============================================
-- 3. updated_at 자동 갱신 함수 생성
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION update_updated_at IS 'updated_at 컬럼을 현재 시각으로 자동 업데이트';

-- ============================================
-- 4. 트리거 생성
-- ============================================

DROP TRIGGER IF EXISTS update_todos_updated_at ON public.todos;

CREATE TRIGGER update_todos_updated_at
  BEFORE UPDATE ON public.todos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- ============================================
-- 5. 인덱스 추가
-- ============================================

CREATE INDEX IF NOT EXISTS idx_todos_updated_at 
ON public.todos(updated_at DESC);

-- ============================================
-- 완료 메시지
-- ============================================

SELECT 'Migration completed successfully! updated_at column added to todos table.' AS result;

