-- ============================================
-- 할 일 관리 서비스 - 성능 최적화 인덱스
-- ============================================

-- ============================================
-- todos 테이블 인덱스
-- ============================================

-- user_id 인덱스 (조회 성능 향상)
-- RLS 정책에서 user_id 조건으로 필터링하므로 필수
CREATE INDEX IF NOT EXISTS idx_todos_user_id 
ON public.todos(user_id);

-- created_date 인덱스 (정렬 성능 향상)
-- 기본 정렬 기준이므로 내림차순 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_todos_created_date 
ON public.todos(created_date DESC);

-- due_date 인덱스 (마감일 정렬 및 필터링)
-- NULL 값이 있을 수 있으므로 NULLS LAST 옵션 적용
CREATE INDEX IF NOT EXISTS idx_todos_due_date 
ON public.todos(due_date ASC NULLS LAST);

-- completed 인덱스 (상태 필터링)
-- 완료/미완료 필터링 성능 향상
CREATE INDEX IF NOT EXISTS idx_todos_completed 
ON public.todos(completed);

-- priority 인덱스 (우선순위 필터링)
-- 우선순위별 조회 성능 향상
CREATE INDEX IF NOT EXISTS idx_todos_priority 
ON public.todos(priority);

-- category GIN 인덱스 (배열 검색)
-- 카테고리 배열 검색 성능 향상
CREATE INDEX IF NOT EXISTS idx_todos_category 
ON public.todos USING GIN(category);

-- 복합 인덱스: user_id + completed (자주 사용되는 조합)
-- "내 할 일 중 완료되지 않은 것" 조회 최적화
CREATE INDEX IF NOT EXISTS idx_todos_user_completed 
ON public.todos(user_id, completed);

-- 복합 인덱스: user_id + created_date (자주 사용되는 조합)
-- "내 할 일을 최근 생성 순으로" 조회 최적화
CREATE INDEX IF NOT EXISTS idx_todos_user_created 
ON public.todos(user_id, created_date DESC);

-- title 텍스트 검색 인덱스
-- 제목 검색 성능 향상 (ILIKE 사용 시)
CREATE INDEX IF NOT EXISTS idx_todos_title_trgm 
ON public.todos USING GIN(title gin_trgm_ops);

-- description 텍스트 검색 인덱스
-- 설명 검색 성능 향상 (ILIKE 사용 시)
CREATE INDEX IF NOT EXISTS idx_todos_description_trgm 
ON public.todos USING GIN(description gin_trgm_ops);

-- ============================================
-- profiles 테이블 인덱스
-- ============================================

-- name 인덱스 (사용자 이름 검색)
CREATE INDEX IF NOT EXISTS idx_profiles_name 
ON public.profiles(name);

-- created_at 인덱스 (가입일 정렬)
CREATE INDEX IF NOT EXISTS idx_profiles_created_at 
ON public.profiles(created_at DESC);

-- ============================================
-- pg_trgm 확장 활성화
-- ============================================
-- 텍스트 검색을 위한 trigram 확장
-- 이미 활성화되어 있을 수 있으므로 IF NOT EXISTS 사용

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- ============================================
-- 인덱스 정보 조회 쿼리 (참고용)
-- ============================================

-- 모든 인덱스 목록 조회
-- SELECT 
--   schemaname,
--   tablename,
--   indexname,
--   indexdef
-- FROM pg_indexes
-- WHERE schemaname = 'public'
-- ORDER BY tablename, indexname;

-- 특정 테이블의 인덱스 크기 조회
-- SELECT
--   indexname,
--   pg_size_pretty(pg_relation_size(indexrelid)) AS index_size
-- FROM pg_stat_user_indexes
-- WHERE schemaname = 'public' AND relname = 'todos'
-- ORDER BY pg_relation_size(indexrelid) DESC;

-- 인덱스 사용 통계 조회
-- SELECT
--   schemaname,
--   tablename,
--   indexname,
--   idx_scan AS index_scans,
--   idx_tup_read AS tuples_read,
--   idx_tup_fetch AS tuples_fetched
-- FROM pg_stat_user_indexes
-- WHERE schemaname = 'public'
-- ORDER BY idx_scan DESC;

