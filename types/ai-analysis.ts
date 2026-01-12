/**
 * AI 할 일 분석 관련 타입 정의
 */

/**
 * 분석 기간 타입
 */
export type AnalysisPeriod = 'today' | 'week';

/**
 * AI 분석 요청 데이터
 */
export interface AnalyzeTodosRequest {
  /** 분석 기간 */
  period: AnalysisPeriod;
}

/**
 * AI 분석 결과
 */
export interface TodoAnalysisResult {
  /** 전체 요약 */
  summary: string;
  /** 긴급 작업 목록 */
  urgentTasks: string[];
  /** 인사이트 목록 */
  insights: string[];
  /** 추천 사항 목록 */
  recommendations: string[];
}

/**
 * AI 분석 API 응답
 */
export interface AnalyzeTodosResponse {
  success: boolean;
  data?: TodoAnalysisResult;
  error?: string;
}
