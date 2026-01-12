/**
 * 날짜 및 시간 유틸리티 함수
 */

/**
 * ISO 문자열을 datetime-local input 형식으로 변환
 * @param isoString - ISO 8601 형식의 날짜 문자열 (예: "2026-01-05T06:00:00.000Z")
 * @returns datetime-local 형식 문자열 (예: "2026-01-05T15:00")
 * 
 * @example
 * // UTC: 2026-01-05T06:00:00.000Z
 * // 한국 시간(UTC+9): 2026-01-05T15:00
 * toDatetimeLocal("2026-01-05T06:00:00.000Z") // "2026-01-05T15:00"
 */
export const toDatetimeLocal = (isoString: string): string => {
  if (!isoString) return '';
  
  try {
    const date = new Date(isoString);
    
    // 로컬 타임존으로 변환
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  } catch (error) {
    console.error('날짜 변환 오류:', error);
    return '';
  }
};

/**
 * datetime-local input 값을 ISO 문자열로 변환
 * @param datetimeLocal - datetime-local 형식 문자열 (예: "2026-01-05T15:00")
 * @returns ISO 8601 형식 문자열 (예: "2026-01-05T06:00:00.000Z")
 * 
 * @example
 * // 한국 시간(UTC+9): 2026-01-05T15:00
 * // UTC: 2026-01-05T06:00:00.000Z
 * fromDatetimeLocal("2026-01-05T15:00") // "2026-01-05T06:00:00.000Z"
 */
export const fromDatetimeLocal = (datetimeLocal: string): string => {
  if (!datetimeLocal) return '';
  
  try {
    // datetime-local 값은 로컬 타임존으로 해석됨
    const date = new Date(datetimeLocal);
    
    // ISO 문자열로 변환 (UTC)
    return date.toISOString();
  } catch (error) {
    console.error('날짜 변환 오류:', error);
    return '';
  }
};

/**
 * 날짜 문자열을 로컬 타임존으로 포맷팅
 * @param dateString - ISO 8601 형식의 날짜 문자열
 * @param formatString - 포맷 문자열 (기본: 'yyyy년 MM월 dd일 HH:mm')
 * @returns 포맷팅된 문자열
 */
export const formatDate = (dateString: string, formatString?: string): string => {
  if (!dateString) return '';
  
  try {
    const date = new Date(dateString);
    
    // 기본 포맷
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    if (formatString === 'date-only') {
      return `${year}년 ${month}월 ${day}일`;
    }
    
    if (formatString === 'short') {
      return `${month}/${day} ${hours}:${minutes}`;
    }
    
    return `${year}년 ${month}월 ${day}일 ${hours}:${minutes}`;
  } catch (error) {
    console.error('날짜 포맷팅 오류:', error);
    return dateString;
  }
};

/**
 * 날짜가 과거인지 확인
 * @param dateString - ISO 8601 형식의 날짜 문자열
 * @returns 과거면 true, 아니면 false
 */
export const isPast = (dateString: string): boolean => {
  if (!dateString) return false;
  
  try {
    const date = new Date(dateString);
    const now = new Date();
    return date < now;
  } catch (error) {
    return false;
  }
};

/**
 * 두 날짜 사이의 차이 계산
 * @param dateString - ISO 8601 형식의 날짜 문자열
 * @returns 남은 일수 (과거면 음수)
 */
export const getDaysRemaining = (dateString: string): number => {
  if (!dateString) return 0;
  
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diff = date.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  } catch (error) {
    return 0;
  }
};

/**
 * 날짜가 오늘인지 확인
 * @param dateString - ISO 8601 형식의 날짜 문자열
 * @returns 오늘이면 true, 아니면 false
 */
export const isToday = (dateString: string): boolean => {
  if (!dateString) return false;
  
  try {
    const date = new Date(dateString);
    const today = new Date();
    
    return (
      date.getFullYear() === today.getFullYear() &&
      date.getMonth() === today.getMonth() &&
      date.getDate() === today.getDate()
    );
  } catch (error) {
    return false;
  }
};

/**
 * 날짜가 이번 주인지 확인
 * @param dateString - ISO 8601 형식의 날짜 문자열
 * @returns 이번 주면 true, 아니면 false
 */
export const isThisWeek = (dateString: string): boolean => {
  if (!dateString) return false;
  
  try {
    const date = new Date(dateString);
    const today = new Date();
    
    // 이번 주의 시작 (일요일 00:00:00)
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    // 이번 주의 끝 (토요일 23:59:59)
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);
    endOfWeek.setHours(0, 0, 0, 0);
    
    return date >= startOfWeek && date < endOfWeek;
  } catch (error) {
    return false;
  }
};

/**
 * 이번 주의 시작일과 종료일 가져오기
 * @returns { start: Date, end: Date }
 */
export const getWeekRange = (): { start: Date; end: Date } => {
  const today = new Date();
  
  // 이번 주의 시작 (일요일 00:00:00)
  const start = new Date(today);
  start.setDate(today.getDate() - today.getDay());
  start.setHours(0, 0, 0, 0);
  
  // 이번 주의 끝 (토요일 23:59:59)
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  
  return { start, end };
};
