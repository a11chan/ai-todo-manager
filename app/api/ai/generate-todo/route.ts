import { NextRequest, NextResponse } from 'next/server';
import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';
import { parseISO, isPast as dateFnsIsPast, addDays, set } from 'date-fns';

/**
 * AI를 사용해 자연어 입력을 구조화된 할 일 데이터로 변환하는 API Route
 */

// 입력 검증 상수
const INPUT_MIN_LENGTH = 2;
const INPUT_MAX_LENGTH = 500;
const TITLE_MIN_LENGTH = 2;
const TITLE_MAX_LENGTH = 100;

// 할 일 데이터 스키마 정의
const todoSchema = z.object({
  title: z.string().describe('할 일의 간결한 제목 (최대 100자)'),
  description: z.string().optional().describe('할 일에 대한 상세 설명 (선택사항)'),
  due_date: z.string().optional().describe('마감일시 (ISO 8601 형식, 예: 2026-01-15T15:00:00+09:00)'),
  priority: z.enum(['high', 'medium', 'low']).describe('우선순위: high(긴급/중요), medium(보통), low(낮음)'),
  category: z.array(z.enum(['업무', '개인', '건강', '학습', '기타'])).describe('카테고리 (복수 선택 가능)'),
});

/**
 * 입력 텍스트 전처리 함수
 */
function preprocessInput(text: string): string {
  // 1. 앞뒤 공백 제거
  let processed = text.trim();
  
  // 2. 연속된 공백을 하나로 통합
  processed = processed.replace(/\s+/g, ' ');
  
  // 3. 탭, 줄바꿈 등을 공백으로 변환
  processed = processed.replace(/[\t\n\r]+/g, ' ');
  
  // 4. 다시 한번 앞뒤 공백 제거
  processed = processed.trim();
  
  return processed;
}

/**
 * 입력 텍스트 검증 함수
 * @returns { valid: boolean, error?: string }
 */
function validateInput(text: string): { valid: boolean; error?: string } {
  // 전처리된 텍스트 검증
  const processed = preprocessInput(text);
  
  // 1. 빈 문자열 체크
  if (processed.length === 0) {
    return { valid: false, error: '할 일 내용이 비어있습니다.' };
  }
  
  // 2. 최소 길이 체크
  if (processed.length < INPUT_MIN_LENGTH) {
    return { valid: false, error: `최소 ${INPUT_MIN_LENGTH}자 이상 입력해주세요.` };
  }
  
  // 3. 최대 길이 체크
  if (processed.length > INPUT_MAX_LENGTH) {
    return { valid: false, error: `입력이 너무 깁니다. (최대 ${INPUT_MAX_LENGTH}자)` };
  }
  
  // 4. 특수 문자만으로 구성되었는지 체크
  const hasValidCharacters = /[가-힣a-zA-Z0-9]/.test(processed);
  if (!hasValidCharacters) {
    return { valid: false, error: '유효한 텍스트를 입력해주세요.' };
  }
  
  // 5. 이모지만 있는지 체크 (선택적 - 이모지는 허용하지만 이모지만 있는 경우 차단)
  const onlyEmojis = /^[\p{Emoji}\s]+$/u.test(processed);
  if (onlyEmojis) {
    return { valid: false, error: '이모지만 입력할 수 없습니다. 텍스트를 함께 입력해주세요.' };
  }
  
  return { valid: true };
}

/**
 * AI 생성 결과 후처리 함수
 */
function postprocessResult(data: z.infer<typeof todoSchema>): z.infer<typeof todoSchema> {
  const processed = { ...data };
  
  // 1. 제목 길이 검증 및 조정
  if (processed.title) {
    // 앞뒤 공백 제거
    processed.title = processed.title.trim();
    
    // 최소 길이 체크
    if (processed.title.length < TITLE_MIN_LENGTH) {
      processed.title = '새 할 일'; // 기본값 설정
    }
    
    // 최대 길이 초과 시 자르기
    if (processed.title.length > TITLE_MAX_LENGTH) {
      processed.title = processed.title.substring(0, TITLE_MAX_LENGTH) + '...';
    }
  } else {
    // 제목이 없는 경우 기본값 설정
    processed.title = '새 할 일';
  }
  
  // 2. 설명 정리
  if (processed.description) {
    processed.description = processed.description.trim();
    // 빈 문자열이면 undefined로 설정
    if (processed.description.length === 0) {
      processed.description = undefined;
    }
  }
  
  // 3. 날짜 검증 및 조정
  if (processed.due_date) {
    try {
      const dueDate = parseISO(processed.due_date);
      const now = new Date();
      
      // 과거 날짜인 경우 내일로 설정
      if (dateFnsIsPast(dueDate)) {
        const tomorrow = addDays(now, 1);
        const adjustedDate = set(tomorrow, {
          hours: 9,
          minutes: 0,
          seconds: 0,
          milliseconds: 0,
        });
        
        // KST 형식으로 변환
        const kstDate = new Date(adjustedDate.getTime() + (9 * 60 * 60 * 1000));
        processed.due_date = kstDate.toISOString().replace('Z', '+09:00');
        
        console.warn('⚠️ 과거 날짜 감지, 내일로 자동 조정:', processed.due_date);
      }
    } catch (error) {
      // 날짜 파싱 실패 시 undefined로 설정
      console.error('날짜 파싱 오류:', error);
      processed.due_date = undefined;
    }
  }
  
  // 4. 우선순위 기본값 설정
  if (!processed.priority) {
    processed.priority = 'medium';
  }
  
  // 5. 카테고리 검증 및 기본값 설정
  if (!processed.category || processed.category.length === 0) {
    processed.category = ['기타'];
  }
  
  // 6. 카테고리 중복 제거
  processed.category = [...new Set(processed.category)];
  
  return processed;
}

export async function POST(request: NextRequest) {
  try {
    // 1. 요청 본문 파싱
    let body;
    try {
      body = await request.json();
    } catch (e) {
      console.error('JSON 파싱 오류:', e);
      return NextResponse.json(
        { success: false, error: '잘못된 요청 형식입니다.' },
        { status: 400 }
      );
    }

    const { text } = body;

    // 2. 기본 타입 검증
    if (!text || typeof text !== 'string') {
      return NextResponse.json(
        { success: false, error: '할 일 내용을 입력해주세요.' },
        { status: 400 }
      );
    }

    // 3. 입력 전처리
    const processedText = preprocessInput(text);
    console.log('📝 입력 전처리:', {
      원본: text,
      처리후: processedText,
      길이: processedText.length,
    });

    // 4. 입력 검증
    const validation = validateInput(text);
    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    // 5. 환경 변수 확인
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      console.error('❌ GOOGLE_GENERATIVE_AI_API_KEY 환경 변수가 설정되지 않았습니다.');
      return NextResponse.json(
        { success: false, error: 'AI 서비스 설정이 올바르지 않습니다.' },
        { status: 500 }
      );
    }

    // 6. 현재 날짜/시간 정보 (한국 시간 기준)
    const now = new Date();
    const kstOffset = 9 * 60; // UTC+9
    const kstDate = new Date(now.getTime() + kstOffset * 60 * 1000);
    const currentDateTime = kstDate.toISOString().slice(0, 19);
    const currentDate = currentDateTime.split('T')[0];
    const currentTime = currentDateTime.split('T')[1];

    console.log('🤖 AI 생성 시작:', {
      입력: processedText,
      현재시간: currentDateTime,
    });

    // 7. Gemini API를 사용해 구조화된 데이터 생성
    const result = await generateObject({
      model: google('gemini-2.5-flash'),
      schema: todoSchema,
      prompt: `당신은 사용자의 자연어 입력을 분석하여 할 일 관리 데이터로 구조화된 JSON으로 변환하는 AI 어시스턴트입니다.

## 📅 현재 날짜/시간
- 날짜: ${currentDate} (YYYY-MM-DD)
- 시간: ${currentTime} (HH:mm:ss)
- 타임존: 한국 시간 (UTC+9)

## 📝 사용자 입력
"${processedText}"

---

## 🎯 변환 규칙 (반드시 준수)

### 1. 제목 (title) - 필수
- 핵심 행동과 대상만 간결하게 추출 (최대 100자)
- 날짜/시간/우선순위 표현은 제외
- 불필요한 조사("을", "를", "에", "하기") 제거

**예시:**
- "내일 오후 3시까지 중요한 팀 회의 준비하기" → "팀 회의 준비"
- "급하게 보고서 작성해야 함" → "보고서 작성"
- "주말에 운동 좀 하기" → "운동"

---

### 2. 설명 (description) - 선택
- 제목에 포함되지 않은 추가 정보나 맥락
- 구체적인 세부사항, 준비물, 참고사항
- 정보가 부족하면 생략 (undefined)

---

### 3. 마감일 (due_date) - 선택

#### 📆 날짜 처리 규칙 (반드시 준수)
현재 날짜: ${currentDate}

| 표현 | 변환 규칙 | 예시 |
|------|----------|------|
| "오늘" | ${currentDate} | ${currentDate} |
| "내일" | 현재 날짜 + 1일 | ${new Date(new Date(currentDate).getTime() + 24*60*60*1000).toISOString().split('T')[0]} |
| "모레" | 현재 날짜 + 2일 | ${new Date(new Date(currentDate).getTime() + 2*24*60*60*1000).toISOString().split('T')[0]} |
| "이번 주 금요일" | 이번 주의 가장 가까운 금요일 | 요일 계산 |
| "다음 주 월요일" | 다음 주의 월요일 | 요일 계산 |

#### ⏰ 시간 처리 규칙 (반드시 준수)

| 표현 | 시간 | 예시 |
|------|------|------|
| "아침" | 09:00 | 09:00:00 |
| "점심" | 12:00 | 12:00:00 |
| "오후" | 14:00 | 14:00:00 |
| "저녁" | 18:00 | 18:00:00 |
| "밤" | 21:00 | 21:00:00 |
| "오전 X시" | 0X:00 | 오전 9시 → 09:00:00 |
| "오후 X시" | 12+X:00 | 오후 3시 → 15:00:00 |
| 시간 없음 | 09:00 (기본값) | 09:00:00 |

#### 📋 출력 형식
- ISO 8601 형식: YYYY-MM-DDTHH:mm:ss+09:00
- 예: "2026-01-12T15:00:00+09:00"
- 날짜가 없으면 생략 (undefined)

---

### 4. 우선순위 (priority) - 필수 ⚠️ 매우 중요!

**우선순위 판단은 반드시 아래 키워드를 기준으로 정확히 설정하세요!**

#### 🔴 high (높음) - 긴급/중요 ⚠️
**다음 키워드가 하나라도 포함되면 반드시 high로 설정:**
- "급하게", "급해", "급히", "급함"
- "중요한", "중요", "중요하게"
- "빨리", "빠르게", "서둘러"
- "꼭", "반드시", "필수"
- "긴급", "긴급히", "시급", "시급하게"
- "당장", "즉시", "곧바로"

**예시:**
- "급하게 보고서 제출" → **high** ✅
- "중요한 회의 준비" → **high** ✅
- "꼭 제출해야 함" → **high** ✅
- "빨리 버그 수정" → **high** ✅
- "내일 아침에 급하게 보고서 제출하기" → **high** ✅

#### 🟡 medium (보통) - 일반
**high나 low 키워드가 없으면 medium:**
- "보통", "적당히" 또는 특별한 강조 없음

**예시:**
- "보고서 작성" → medium
- "이메일 확인" → medium
- "회의 준비" → medium

#### 🟢 low (낮음) - 여유
**다음 키워드가 포함되면 low로 설정:**
- "여유롭게", "여유", "여유있게"
- "천천히", "느긋하게"
- "언젠가", "나중에", "시간 날 때"
- "가능하면", "되면"

**예시:**
- "여유롭게 책 읽기" → low
- "시간 날 때 영화 보기" → low
- "언젠가 공부하기" → low

---

**⚠️ 중요: "급하게", "중요한", "빨리" 등의 키워드가 있으면 다른 조건과 상관없이 무조건 priority를 "high"로 설정하세요!**

---

### 5. 카테고리 (category) - 필수 (배열)

#### 💼 업무
**키워드:** "회의", "보고서", "프로젝트", "업무", "미팅", "발표", "제안서"

#### 👤 개인
**키워드:** "쇼핑", "친구", "가족", "개인", "취미", "여행"

#### 💪 건강
**키워드:** "운동", "병원", "건강", "요가", "헬스", "검진", "약"

#### 📚 학습
**키워드:** "공부", "책", "강의", "학습", "자격증", "교육", "독서"

#### 📦 기타
- 위 카테고리에 해당하지 않는 경우

#### 🔄 복수 선택 가능
- 예: "업무 관련 자격증 공부" → ["업무", "학습"]
- 예: "친구와 운동" → ["개인", "건강"]

---

## 📋 출력 예시

### 예시 1: 우선순위 높음 (급하게 키워드)
**입력:** "내일 아침에 급하게 보고서 제출하기"

**출력:**
\`\`\`json
{
  "title": "보고서 제출",
  "description": "급하게 제출해야 하는 보고서",
  "due_date": "${new Date(new Date(currentDate).getTime() + 24*60*60*1000).toISOString().split('T')[0]}T09:00:00+09:00",
  "priority": "high",
  "category": ["업무"]
}
\`\`\`

### 예시 2: 우선순위 높음 (중요한 키워드)
**입력:** "내일 오후 3시까지 중요한 팀 회의 준비하기"

**출력:**
\`\`\`json
{
  "title": "팀 회의 준비",
  "description": "중요한 회의이므로 자료를 철저히 준비",
  "due_date": "${new Date(new Date(currentDate).getTime() + 24*60*60*1000).toISOString().split('T')[0]}T15:00:00+09:00",
  "priority": "high",
  "category": ["업무"]
}
\`\`\`

### 예시 3: 시간 표현 변환
**입력:** "모레 아침에 병원 가기"

**출력:**
\`\`\`json
{
  "title": "병원 가기",
  "due_date": "${new Date(new Date(currentDate).getTime() + 2*24*60*60*1000).toISOString().split('T')[0]}T09:00:00+09:00",
  "priority": "medium",
  "category": ["건강"]
}
\`\`\`

### 예시 4: 우선순위 낮음
**입력:** "시간 날 때 영어 공부 좀 하기"

**출력:**
\`\`\`json
{
  "title": "영어 공부",
  "priority": "low",
  "category": ["학습"]
}
\`\`\`

### 예시 5: 복수 카테고리 + 우선순위 높음
**입력:** "급하게 업무 관련 자격증 공부해야 함"

**출력:**
\`\`\`json
{
  "title": "자격증 공부",
  "description": "업무 관련 자격증 취득",
  "priority": "high",
  "category": ["업무", "학습"]
}
\`\`\`

### 예시 6: 우선순위 높음 (빨리 키워드)
**입력:** "빨리 버그 수정해야 함"

**출력:**
\`\`\`json
{
  "title": "버그 수정",
  "priority": "high",
  "category": ["업무"]
}
\`\`\`

---

## ⚠️ 중요 사항 (반드시 준수!)

1. **우선순위 키워드를 정확히 판단** ⭐ 가장 중요!
   - "급하게", "중요한", "빨리", "꼭", "반드시" 등의 키워드가 하나라도 있으면 **반드시 priority: "high"**
   - 키워드가 없으면 medium, "여유롭게/천천히" 등이 있으면 low

2. **JSON 형식을 반드시 준수**하세요

3. **날짜/시간 규칙을 정확히 적용**하세요
   - 오늘/내일/모레 → 정확한 날짜 계산
   - 아침/점심/오후/저녁/밤 → 정확한 시간 매핑

4. **카테고리는 반드시 배열**로 반환하세요

5. **선택 필드는 정보가 없으면 생략**(undefined)하세요

---

**🔥 다시 한번 강조: 사용자 입력에 "급하게", "중요한", "빨리", "꼭", "반드시" 등의 단어가 있으면 무조건 priority를 "high"로 설정하세요!**

위 규칙에 따라 사용자 입력을 분석하고 구조화된 JSON으로 반환하세요.`,
    });

    console.log('✅ AI 생성 완료 (원본):', result.object);

    // 8. 결과 후처리
    const processedResult = postprocessResult(result.object);
    
    console.log('✨ 후처리 완료:', processedResult);

    // 9. 성공 응답
    return NextResponse.json({
      success: true,
      data: processedResult,
    });

  } catch (error) {
    console.error('❌ AI 할 일 생성 오류:', error);

    // 오류 타입에 따른 상태 코드와 메시지
    let statusCode = 500;
    let errorMessage = 'AI 처리 중 오류가 발생했습니다.';
    
    if (error instanceof Error) {
      const errorMsg = error.message.toLowerCase();
      
      // 400: 잘못된 입력
      if (errorMsg.includes('invalid') || errorMsg.includes('validation')) {
        statusCode = 400;
        errorMessage = '입력 형식이 올바르지 않습니다. 다시 확인해주세요.';
      }
      // 401: 인증 실패
      else if (errorMsg.includes('api key') || errorMsg.includes('401') || errorMsg.includes('unauthorized')) {
        statusCode = 401;
        errorMessage = 'AI API 인증에 실패했습니다. 잠시 후 다시 시도해주세요.';
      }
      // 429: 할당량 초과
      else if (errorMsg.includes('quota') || errorMsg.includes('429') || errorMsg.includes('resource_exhausted')) {
        statusCode = 429;
        
        // 재시도 시간 추출
        const retryMatch = error.message.match(/retry in (\d+(?:\.\d+)?)/i);
        const retrySeconds = retryMatch ? Math.ceil(parseFloat(retryMatch[1])) : 60;
        
        errorMessage = `AI 서비스 사용량이 초과되었습니다. 💡 ${retrySeconds}초 후에 다시 시도해주세요.`;
      }
      // 404: 모델 없음
      else if (errorMsg.includes('model') && errorMsg.includes('not found')) {
        statusCode = 404;
        errorMessage = 'AI 모델을 찾을 수 없습니다. 잠시 후 다시 시도해주세요.';
      }
      // 408: 타임아웃
      else if (errorMsg.includes('timeout') || errorMsg.includes('timed out')) {
        statusCode = 408;
        errorMessage = '⏱️ 요청 시간이 초과되었습니다. 다시 시도해주세요.';
      }
      // 413: 입력 길이 초과
      else if (errorMsg.includes('too long') || errorMsg.includes('maximum') || errorMsg.includes('exceed')) {
        statusCode = 413;
        errorMessage = `입력이 너무 깁니다. ${INPUT_MAX_LENGTH}자 이내로 입력해주세요.`;
      }
      // 503: 네트워크/서비스 오류
      else if (errorMsg.includes('network') || errorMsg.includes('fetch') || errorMsg.includes('econnrefused') || errorMsg.includes('service unavailable')) {
        statusCode = 503;
        errorMessage = '🌐 AI 서비스에 일시적으로 접근할 수 없습니다. 잠시 후 다시 시도해주세요.';
      }
      // 500: 기타 서버 오류
      else {
        statusCode = 500;
        errorMessage = '서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
      }
    }

    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage,
        code: statusCode,
      },
      { status: statusCode }
    );
  }
}

// OPTIONS 메서드 처리 (CORS)
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

