import { NextRequest, NextResponse } from 'next/server';
import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { isToday, isThisWeek, formatDate } from '@/lib/utils/date';
import type { AnalysisPeriod } from '@/types/ai-analysis';

/**
 * AI 할 일 분석 API Route
 * 사용자의 할 일 목록을 분석하여 요약, 인사이트, 추천사항 제공
 */

// AI 분석 결과 스키마
const analysisSchema = z.object({
  summary: z.string().describe('전체 할 일 요약 (완료율 포함)'),
  urgentTasks: z.array(z.string()).describe('긴급하게 처리해야 할 작업 목록'),
  insights: z.array(z.string()).describe('데이터 기반 인사이트'),
  recommendations: z.array(z.string()).describe('실행 가능한 추천 사항'),
});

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

    const { period } = body as { period?: AnalysisPeriod };

    // 2. 분석 기간 검증
    if (!period || (period !== 'today' && period !== 'week')) {
      return NextResponse.json(
        { success: false, error: '분석 기간을 올바르게 지정해주세요. (today 또는 week)' },
        { status: 400 }
      );
    }

    // 3. 환경 변수 확인
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      console.error('❌ GOOGLE_GENERATIVE_AI_API_KEY 환경 변수가 설정되지 않았습니다.');
      return NextResponse.json(
        { success: false, error: 'AI 서비스 설정이 올바르지 않습니다.' },
        { status: 500 }
      );
    }

    // 4. 사용자 인증 확인
    const supabase = await createClient();
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) {
      console.error('세션 확인 오류:', sessionError);
      return NextResponse.json(
        { success: false, error: '인증에 실패했습니다.' },
        { status: 401 }
      );
    }

    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: '로그인이 필요합니다.' },
        { status: 401 }
      );
    }

    // 5. 사용자의 할 일 목록 조회
    const { data: todos, error: todosError } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_date', { ascending: false });

    if (todosError) {
      console.error('할 일 조회 오류:', todosError);
      return NextResponse.json(
        { success: false, error: '할 일 목록을 불러올 수 없습니다.' },
        { status: 500 }
      );
    }

    if (!todos || todos.length === 0) {
      return NextResponse.json(
        {
          success: true,
          data: {
            summary: '아직 등록된 할 일이 없습니다.',
            urgentTasks: [],
            insights: ['할 일을 등록하여 AI 분석을 받아보세요!'],
            recommendations: ['첫 번째 할 일을 추가해보세요.'],
          },
        },
        { status: 200 }
      );
    }

    // 6. 기간에 따라 할 일 필터링
    const filteredTodos = todos.filter((todo) => {
      if (!todo.due_date) return false;

      if (period === 'today') {
        return isToday(todo.due_date);
      } else {
        return isThisWeek(todo.due_date);
      }
    });

    // 필터링된 할 일이 없는 경우
    if (filteredTodos.length === 0) {
      const periodText = period === 'today' ? '오늘' : '이번 주';
      return NextResponse.json(
        {
          success: true,
          data: {
            summary: `${periodText}에 예정된 할 일이 없습니다.`,
            urgentTasks: [],
            insights: [`${periodText}은 여유로운 일정입니다.`],
            recommendations: ['미래의 할 일을 미리 계획해보세요.'],
          },
        },
        { status: 200 }
      );
    }

    // 7. 분석용 데이터 준비
    const periodText = period === 'today' ? '오늘' : '이번 주';
    const now = new Date();
    const currentDate = formatDate(now.toISOString(), 'date-only');
    const currentTime = `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')}`;

    // 통계 계산
    const totalCount = filteredTodos.length;
    const completedCount = filteredTodos.filter((t) => t.completed).length;
    const completionRate = totalCount > 0 ? ((completedCount / totalCount) * 100).toFixed(1) : 0;

    const priorityCount = {
      high: filteredTodos.filter((t) => t.priority === 'high').length,
      medium: filteredTodos.filter((t) => t.priority === 'medium').length,
      low: filteredTodos.filter((t) => t.priority === 'low').length,
    };

    // 할 일 목록을 텍스트로 변환
    const todosText = filteredTodos
      .map((todo, index) => {
        const status = todo.completed ? '✅ 완료' : '⬜ 미완료';
        const priority = todo.priority === 'high' ? '🔴 높음' : todo.priority === 'medium' ? '🟡 보통' : '🟢 낮음';
        const dueDate = todo.due_date ? formatDate(todo.due_date) : '미정';
        const categories = todo.category?.join(', ') || '미분류';

        return `${index + 1}. [${status}] ${todo.title}
   - 마감: ${dueDate}
   - 우선순위: ${priority}
   - 카테고리: ${categories}
   ${todo.description ? `- 설명: ${todo.description}` : ''}`;
      })
      .join('\n\n');

    console.log('📊 AI 분석 시작:', {
      기간: periodText,
      총개수: totalCount,
      완료율: `${completionRate}%`,
    });

    // 8. Gemini API로 분석 요청 (정교한 프롬프트)
    const result = await generateObject({
      model: google('gemini-2.5-flash'),
      schema: analysisSchema,
      prompt: `당신은 사용자의 할 일 목록을 심층 분석하여 생산성 향상을 돕는 전문 AI 어시스턴트입니다.

# 📅 현재 정보
- **날짜**: ${currentDate}
- **시간**: ${currentTime}
- **분석 기간**: ${periodText}

# 📊 할 일 통계
- **총 할 일**: ${totalCount}개
- **완료**: ${completedCount}개 (${completionRate}%)
- **미완료**: ${totalCount - completedCount}개
- **우선순위 분포**
  - 높음(High): ${priorityCount.high}개
  - 보통(Medium): ${priorityCount.medium}개
  - 낮음(Low): ${priorityCount.low}개

# 📝 할 일 상세 목록
${todosText}

---

# 🎯 심층 분석 가이드라인

당신은 다음 7가지 관점에서 종합적으로 분석해야 합니다:

## 1️⃣ 완료율 분석

### ${period === 'today' ? '일일' : '주간'} 완료율
- 현재 완료율(${completionRate}%)에 대한 평가
- 우선순위별 완료 패턴 파악
  - 높은 우선순위 작업의 완료 비율은?
  - 낮은 우선순위 작업에 시간을 너무 쓰고 있지 않은가?

### 이전 기간 대비 개선도
- ${period === 'today' ? '어제' : '지난주'} 대비 생산성 변화 추정
- 개선 중인 부분은 강조하고 격려

---

## 2️⃣ 시간 관리 분석

### 마감일 준수율
- 마감일이 지난 할 일이 있는가?
- 오늘/내일 마감인 할 일의 완료 상태는?
- 마감일에 여유가 있는 작업은 몇 개인가?

### 연기 패턴
- 과거 마감일을 넘긴 작업이 있다면 패턴 파악
- 자주 미루는 작업 유형 식별

### 시간대별 업무 집중도
- 오전/오후/저녁 중 어느 시간대에 할 일이 집중되어 있는가?
- 특정 시간대에 과부하가 걸리지 않았는가?
- 시간 분산이 필요한가?

---

## 3️⃣ 생산성 패턴 도출

### ${period === 'today' ? '오늘의 집중도' : '주간 생산성 패턴'}
- ${period === 'week' ? '가장 생산적인 요일은 언제인가?' : '현재 시간대에서 집중력을 발휘하고 있는가?'}
- ${period === 'week' ? '어느 요일에 할 일이 많은가?' : '오늘 남은 시간을 어떻게 활용하면 좋을까?'}

### 자주 미루는 작업 유형
- 미완료 상태로 남아있는 작업의 공통점은?
- 우선순위가 높은데도 완료하지 못한 작업이 있는가?

### 완료하기 쉬운 작업의 특징
- 이미 완료한 작업들의 공통 특징은?
- 어떤 유형의 작업을 빠르게 처리하는가?

---

## 4️⃣ 실행 가능한 추천 (매우 중요!)

### 구체적인 시간 관리 팁
- "다음 30분 동안 X 작업에 집중하세요" 같은 즉시 실행 가능한 조언
- 시간 블록을 어떻게 나눌지 제안

### 우선순위 조정 제안
- 긴급하지만 아직 시작하지 않은 작업을 명확히 지적
- 우선순위를 재조정해야 할 작업 제시

### 업무 과부하 분산 전략
- 너무 많은 할 일이 특정 시간대에 몰려 있다면 분산 방법 제안
- "X 작업을 내일로 미루고 Y 작업에 집중하세요" 같은 구체적 조언

---

## 5️⃣ 긍정적 피드백 (반드시 포함!)

### 잘하고 있는 부분 강조
- 완료한 할 일이 있다면 칭찬하고 격려
- 계획적으로 일정을 관리하고 있는 부분 언급
- "이미 X개를 완료하셨네요!" 같은 성취 강조

### 개선점을 긍정적으로 제시
- "아직 X개가 남았지만, 충분히 할 수 있어요!"
- "조금만 더 집중하면 목표 달성이에요!"
- 비난이 아닌 응원의 톤

### 동기부여 메시지
- 사용자가 계속 나아갈 수 있도록 격려
- "거의 다 왔어요!", "화이팅!", "멋져요!" 같은 긍정적 표현

---

## 6️⃣ 기간별 차별화된 분석

${period === 'today' 
  ? `### 오늘의 요약 (Today Focus)
- **당일 집중도**: 현재 시간 기준으로 남은 시간을 어떻게 활용할지
- **우선순위 제시**: 지금 당장 시작해야 할 작업 명확히 지적
- **오늘 안에 완료 가능한 현실적 목표**: "오늘은 X, Y, Z를 마무리하는 걸 목표로 해요!"
- **시간대 최적화**: 오전/오후/저녁 중 지금 해야 할 일

**오늘의 핵심 질문**:
- 지금 당장 무엇을 해야 하는가?
- 오늘 안에 꼭 끝내야 할 건 무엇인가?
- 남은 시간을 어떻게 배분할 것인가?`
  : `### 이번 주 요약 (Weekly Overview)
- **주간 패턴 분석**: 어느 요일에 생산성이 높았는가?
- **남은 요일 계획**: 남은 평일/주말을 어떻게 활용할지
- **다음 주 준비**: 이번 주 패턴을 바탕으로 다음 주 계획 제안
- **주간 균형**: 업무/개인/학습/건강의 균형이 잘 잡혔는가?

**이번 주 핵심 질문**:
- 이번 주 목표를 달성하고 있는가?
- 어떤 요일이 가장 바빴는가?
- 다음 주를 위해 지금 준비할 것은?`}

---

## 7️⃣ 자연스러운 한국어 작성 원칙

### 말투
- 반말과 존댓말을 자연스럽게 섞어 사용 (친구 같은 느낌)
- "~해요", "~네요", "~세요" (존댓말)
- "~야", "~어", "~지" (반말) - 적절히 혼용

### 문장 구조
- 짧고 명확한 문장
- 전문 용어 대신 일상적인 표현
- 이모지를 적절히 활용 (👏, 💪, 🎯, ⚡, 🌟 등)

### 예시 톤
- ✅ "총 8개 중 5개나 완료하셨네요! 62.5%의 달성률이에요 👏"
- ✅ "오후에 할 일이 몰려있어요. 점심 먹고 집중 타임을 가져보는 건 어때요?"
- ❌ "귀하의 업무 완료율은 62.5%입니다." (너무 딱딱함)

---

# 📋 출력 형식

위의 7가지 분석 관점을 종합하여 다음 4가지 항목으로 정리하세요:

## 1. summary (전체 요약)
- ${periodText}의 전체 상황을 1-2문장으로 요약
- 완료율과 주요 성과 강조
- 긍정적이고 격려하는 톤

**${period === 'today' ? '오늘' : '이번 주'} 요약 예시:**
${period === 'today' 
  ? `- "오늘은 총 5개의 할 일 중 3개를 완료하셨어요! 60%의 달성률이에요 💪 남은 2개도 충분히 할 수 있어요!"
- "8개의 할 일이 있고 아직 시작 안 한 게 많네요. 지금부터 집중하면 오늘 안에 절반은 끝낼 수 있어요!"`
  : `- "이번 주는 12개 중 8개를 완료하셨네요! 66.7%의 높은 달성률이에요 🎉 거의 다 왔어요!"
- "이번 주는 총 20개의 할 일을 계획하셨는데, 현재 10개 완료! 딱 절반이네요. 남은 이틀이 승부처예요!"`}

## 2. urgentTasks (긴급 작업 목록)
- 우선순위가 "높음"이고 미완료인 작업
- 마감일이 ${period === 'today' ? '오늘이거나 내일인' : '이번 주 안인'} 미완료 작업
- 최대 3개까지만 선정
- 정말 긴급한 것이 없으면 빈 배열 반환

**예시:**
- ["급한 프로젝트 발표 준비", "오늘 마감 보고서 제출", "중요 미팅 자료 작성"]

## 3. insights (인사이트)
- **2-3개의 데이터 기반 통찰**
- 완료율 분석, 시간 관리, 생산성 패턴을 종합
- 구체적인 수치와 패턴 언급

**${period === 'today' ? '오늘' : '이번 주'} 인사이트 예시:**
${period === 'today'
  ? `- "오전에 이미 2개를 완료하셨어요! 이 페이스를 유지하면 오늘 목표 달성 가능해요 🚀"
- "오후 2-4시에 할 일이 3개나 몰려있네요. 점심 시간을 조금 줄이고 미리 시작하면 좋겠어요."
- "높은 우선순위 작업 2개가 아직 손도 안 댔어요. 지금 바로 시작하는 게 좋을 것 같아요!"`
  : `- "월요일과 화요일에 각각 4개씩 완료하셨네요! 주초에 집중력이 최고예요 ⚡"
- "업무 카테고리가 전체의 70%를 차지해요. 이번 주는 업무 집중 주간이네요!"
- "목요일에 할 일이 6개로 가장 많아요. 수요일에 미리 일부를 처리하면 부담이 줄어들 거예요."`}

## 4. recommendations (추천 사항)
- **2-3개의 즉시 실행 가능한 조언**
- 구체적인 시간 관리 팁 포함
- 우선순위 조정 및 분산 전략 제시
- 긍정적이고 동기부여되는 표현

**${period === 'today' ? '오늘' : '이번 주'} 추천 예시:**
${period === 'today'
  ? `- "지금부터 30분 동안 '프로젝트 발표 준비'에만 집중해보세요. 타이머를 맞춰두는 것도 좋아요!"
- "오후에 몰린 일정 때문에 점심을 간단히 하고, 1시부터 작업 시작하는 걸 추천해요."
- "이미 3개나 완료하셨어요! 👏 잠깐 휴식하고 남은 2개를 마무리하면 오늘은 완벽!"`
  : `- "목요일에 할 일이 너무 많아요. '낮은 우선순위' 작업 2개를 금요일로 옮기는 게 어떨까요?"
- "이번 주 후반전이에요! 지금까지 잘해오셨으니 남은 4개도 충분히 끝낼 수 있어요 💪"
- "다음 주를 위해 일요일 저녁에 주간 계획을 세워보세요. 이번 주처럼 잘 해낼 수 있을 거예요!"`}

---

# ⚠️ 반드시 지켜야 할 원칙

1. ✅ **데이터 기반**: 실제 통계와 패턴을 근거로 분석
2. ✅ **긍정적 톤**: 잘하고 있는 부분을 먼저 칭찬
3. ✅ **실행 가능성**: "지금 당장" 또는 "다음 30분" 같은 구체적 시간 제시
4. ✅ **동기부여**: 사용자가 계속 진행할 수 있도록 격려
5. ✅ **자연스러운 한국어**: 친구에게 조언하듯 편안한 말투
6. ✅ **기간별 차별화**: 오늘/이번 주의 초점이 다름을 인식
7. ✅ **이모지 활용**: 적절한 이모지로 시각적 효과 (👏, 💪, 🎯, ⚡, 🌟, 🚀 등)

---

위의 심층 분석 가이드라인을 바탕으로 ${periodText}의 할 일을 종합적으로 분석하고, 사용자가 즉시 실천할 수 있는 인사이트와 추천사항을 제공해주세요.`,
    });

    console.log('✅ AI 분석 완료:', result.object);

    // 9. 성공 응답
    return NextResponse.json({
      success: true,
      data: result.object,
    });
  } catch (error) {
    console.error('❌ AI 분석 오류:', error);

    let statusCode = 500;
    let errorMessage = 'AI 분석 중 오류가 발생했습니다.';

    if (error instanceof Error) {
      const errorMsg = error.message.toLowerCase();

      if (errorMsg.includes('quota') || errorMsg.includes('429') || errorMsg.includes('resource_exhausted')) {
        statusCode = 429;
        const retryMatch = error.message.match(/retry in (\d+(?:\.\d+)?)/i);
        const retrySeconds = retryMatch ? Math.ceil(parseFloat(retryMatch[1])) : 60;
        errorMessage = `AI 서비스 사용량이 초과되었습니다. 💡 ${retrySeconds}초 후에 다시 시도해주세요.`;
      } else if (errorMsg.includes('api key') || errorMsg.includes('401') || errorMsg.includes('unauthorized')) {
        statusCode = 401;
        errorMessage = 'AI API 인증에 실패했습니다.';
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
