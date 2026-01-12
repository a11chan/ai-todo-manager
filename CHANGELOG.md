# 변경 이력

AI 할 일 관리 서비스의 주요 변경 사항을 기록합니다.

## [v0.8.4] - 2026-01-13 📝 문구 일관성 개선

### 🔧 개선 사항

#### 서비스 설명 문구 통일
- **변경 전**: "AI가 도와주는 스마트한 일정 관리 서비스"
- **변경 후**: "AI가 도와주는 스마트한 할 일 관리"
- **이유**: 서비스명 "AI 할 일 관리"와 일관성 유지, 간결성 개선

**수정된 파일:**
- `app/login/page.tsx` - 로그인 페이지 소개 문구
- `app/signup/page.tsx` - 회원가입 페이지 소개 문구
- `README.md` - 프로젝트 소개 문구

---

## [v0.8.3] - 2026-01-13 🎨 SEO 및 메타데이터 개선

### ✨ 새로운 기능

#### SEO 최적화 및 메타데이터 추가
- **Next.js 15 Metadata API**: 완전한 메타데이터 구조 구현
- **기본 메타데이터**:
  - Title: "AI 할 일 관리 서비스" (템플릿 포함)
  - Description: "AI가 도와주는 똑똑한 할 일 관리 서비스"
  - Keywords: 할 일 관리, TODO, AI, 인공지능, 생산성 등
- **Open Graph (SNS 공유)**: Facebook, LinkedIn, Kakao 등 최적화
- **Twitter Card**: 대형 이미지 카드 지원
- **검색 엔진 최적화**: robots, googleBot 설정
- **테마 컬러**: 라이트/다크 모드별 브라우저 UI 색상
- **아이콘**: 파비콘, Apple Touch Icon 설정
- **Viewport**: 모바일 최적화 설정

**수정된 파일:**
- `app/layout.tsx` - 완전한 Metadata 객체 추가

**참고**: OG 이미지(`/og-image.png`)는 추후 실제 이미지로 교체 필요 (권장: 1200x630px)

---

## [v0.8.2] - 2026-01-11 🐛 빌드 오류 수정

### 🐛 버그 수정

#### 1. TypeScript 빌드 오류 해결 - AI SDK
- **오류**: `google()` 함수에 2개의 인자 전달 (Expected 1 arguments, but got 2)
- **원인**: `@ai-sdk/google` 최신 버전에서 API 키를 환경 변수에서 자동으로 가져옴
- **수정**: `google('gemini-2.5-flash', { apiKey })` → `google('gemini-2.5-flash')`

**수정된 파일:**
- `app/api/ai/analyze-todos/route.ts`
- `app/api/ai/generate-todo/route.ts`

**참고**: API 키는 여전히 환경 변수 `GOOGLE_GENERATIVE_AI_API_KEY`에서 자동으로 로드됩니다.

#### 2. TypeScript 빌드 오류 해결 - Resizable 컴포넌트
- **오류**: `Property 'PanelGroup' does not exist on type 'typeof import(...react-resizable-panels')`
- **원인**: `react-resizable-panels` 패키지가 설치되지 않았으며, 컴포넌트도 프로젝트에서 사용되지 않음
- **수정**: 사용되지 않는 `components/ui/resizable.tsx` 파일 삭제

**삭제된 파일:**
- `components/ui/resizable.tsx` (프로젝트에서 미사용)

#### 3. TypeScript 빌드 오류 해결 - TodoPriority 타입
- **오류**: `Element implicitly has an 'any' type because expression of type 'any' can't be used to index type 'Record<TodoPriority, number>'`
- **원인**: Supabase 쿼리 결과의 `priority` 필드 타입이 명시적으로 추론되지 않음
- **수정**: `TodoPriority` 타입 import 추가 및 명시적 타입 캐스팅

**수정된 파일:**
- `lib/api/todos.ts`

#### 4. Next.js 빌드 오류 해결 - useSearchParams Suspense
- **오류**: `useSearchParams() should be wrapped in a suspense boundary at page "/login"`
- **원인**: Next.js 15/16에서 `useSearchParams()`를 사용하는 컴포넌트는 `<Suspense>` 경계로 감싸야 함
- **수정**: 페이지를 Content 컴포넌트와 Suspense wrapper로 분리

**수정된 파일:**
- `app/login/page.tsx` - `LoginPageContent` + `LoginPage` (Suspense 래퍼)
- `app/signup/page.tsx` - `SignupPageContent` + `SignupPage` (Suspense 래퍼)

### ✅ 빌드 성공
프로덕션 빌드가 성공적으로 완료되었습니다! 🎉

```
✓ Compiled successfully in 4.2s
✓ Generating static pages using 11 workers (8/8) in 868.9ms
```

---

## [v0.8.1] - 2026-01-11 🎨 AI 분석 UI 대폭 개선

### ✨ 새로운 기능 - 개선된 시각적 디자인

#### 📊 완료율 시각화
- **진행바 (Progress Bar)**: 완료율을 시각적으로 표시
- **큰 숫자**: 달성률을 강조하는 대형 폰트
- **그라데이션 카드**: 전체 요약 섹션에 accent 그라데이션 배경

#### 🎯 긴급 작업 강조
- **개별 카드 레이아웃**: 각 긴급 작업을 별도 카드로 표시
- **Badge 추가**: 긴급도와 개수를 배지로 시각화
- **호버 효과**: 마우스 오버 시 테두리 강조
- **아이콘**: Target, Clock 아이콘으로 시각적 구분

#### 💡 인사이트 카드 그리드
- **반응형 그리드**: 모바일 1열, 태블릿 2열, 데스크톱 3열
- **아이콘 뱃지**: 각 인사이트 카드에 Zap 아이콘
- **호버 애니메이션**: 카드 배경색 전환 효과
- **compact 레이아웃**: 공간 효율적인 구성

#### ✨ 실행 가능한 추천
- **대형 카드**: 각 추천사항을 독립적인 카드로
- **화살표 아이콘**: ArrowRight 아이콘이 호버 시 이동
- **그룹 애니메이션**: 전체 카드에 호버 효과
- **명확한 구분**: 배경색과 테두리로 구분

#### 🎨 초기 상태 (분석 전)
- **블러 효과**: Sparkles 아이콘 뒤 배경 블러
- **애니메이션**: 아이콘 pulse 애니메이션
- **설명 텍스트**: AI 분석 기능 소개
- **강조된 버튼**: 큰 사이즈의 CTA 버튼

#### ⚠️ 오류 상태
- **Alert 컴포넌트**: Shadcn/ui Alert 사용
- **재시도 버튼**: 오류 메시지 옆에 즉시 재시도 가능
- **아이콘**: AlertTriangle으로 주의 표시

#### 🔄 로딩 상태
- **Loader2**: 회전 애니메이션 아이콘
- **상태 텍스트**: "AI 분석 중..." 표시
- **버튼 비활성화**: 중복 요청 방지

### 🎯 UI/UX 개선사항

| 항목 | 이전 | 현재 |
|------|------|------|
| **완료율** | 텍스트만 | 진행바 + 대형 숫자 ✅ |
| **긴급 작업** | 단순 리스트 | 개별 카드 + 배지 ✅ |
| **인사이트** | 세로 리스트 | 반응형 그리드 ✅ |
| **추천사항** | 텍스트 | 대형 카드 + 애니메이션 ✅ |
| **초기 상태** | 단순 | 블러 + 애니메이션 ✅ |
| **오류 상태** | Toast만 | Alert + 재시도 버튼 ✅ |
| **반응형** | 기본 | md/lg 브레이크포인트 ✅ |

### 🎨 새로운 컴포넌트

- **Progress**: Shadcn/ui 진행바 (완료율 시각화)
- **Badge**: 긴급도, 개수, 기간 표시
- **Alert**: 오류 상태 표시
- **Card 변형**: 그라데이션, 호버 효과

### 📱 반응형 디자인

```tsx
// 인사이트 그리드
<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">

// 모바일: 1열
// 태블릿 (md): 2열
// 데스크톱 (lg): 3열
```

### 🎭 애니메이션 효과

- **pulse**: 초기 Sparkles 아이콘
- **spin**: 로딩 Loader2 아이콘
- **translate**: 추천사항 화살표 호버
- **transition-colors**: 카드 배경/테두리

---

## [v0.8.0] - 2026-01-11 🧠 AI 분석 프롬프트 대폭 개선

### ✨ 새로운 기능 - 정교한 심층 분석

#### AI 분석 시스템 프롬프트 전면 개선
- **7가지 관점의 종합 분석 시스템 구축**

#### 1️⃣ 완료율 분석
- 일일/주간 완료율 심층 평가
- 우선순위별 완료 패턴 분석
- 이전 기간 대비 개선도 비교

#### 2️⃣ 시간 관리 분석
- 마감일 준수율 계산
- 연기된 할 일의 빈도 및 패턴 파악
- 시간대별 업무 집중도 분포 분석

#### 3️⃣ 생산성 패턴 도출
- 가장 생산적인 요일과 시간대 식별
- 자주 미루는 작업 유형 감지
- 완료하기 쉬운 작업의 공통 특징 분석

#### 4️⃣ 실행 가능한 추천 (강화)
- 구체적인 시간 관리 팁 ("다음 30분 동안...")
- 우선순위 조정 및 일정 재배치 제안
- 업무 과부하 분산 전략 포함

#### 5️⃣ 긍정적 피드백 (필수)
- 사용자가 잘하고 있는 부분 강조 및 칭찬
- 개선점을 격려하는 긍정적 톤으로 제시
- 동기부여 메시지 필수 포함

#### 6️⃣ 기간별 차별화 분석
- **오늘의 요약**: 당일 집중도 + 남은 시간 활용법 + 즉시 시작할 작업
- **이번 주 요약**: 주간 패턴 + 남은 요일 계획 + 다음 주 준비 제안

#### 7️⃣ 자연스러운 한국어
- 친구 같은 말투 (반말/존댓말 혼용)
- 짧고 명확한 문장 구조
- 적절한 이모지 활용 (👏, 💪, 🎯, ⚡, 🌟, 🚀)

### 🎯 개선 효과

| 항목 | 이전 | 현재 |
|------|------|------|
| **분석 깊이** | 기본적 | 7가지 관점 종합 ✅ |
| **시간 관리** | 일반적 | 구체적 시간 제시 ✅ |
| **실행 가능성** | 추상적 | "다음 30분" 같은 즉시 실행 ✅ |
| **동기부여** | 선택적 | 필수 포함 ✅ |
| **기간별 차이** | 미미함 | 명확한 차별화 ✅ |

### 📝 프롬프트 개선 사항

- **길이**: 약 250줄 → 약 450줄 (180% 확장)
- **구조**: 단순 요청 → 7단계 심층 분석 가이드
- **예시**: 기본 예시 → 기간별 맞춤 예시 (오늘/이번 주)
- **톤**: 일반적 → 친구 같은 격려 (강화)

---

## [v0.7.2] - 2026-01-11 🔄 AI 모델 복원

### 🔧 개선사항

#### AI 모델 복원: gemini-2.0-flash → gemini-2.5-flash

- **변경 이유**: 신규 API 키 발급으로 할당량 확보
- **모델**: `gemini-2.5-flash` (최신 버전)
- **영향받는 API**
  - `/api/ai/generate-todo`: AI 할 일 생성
  - `/api/ai/analyze-todos`: AI 분석 및 인사이트

---

## [v0.7.1] - 2026-01-11 🔧 AI 모델 임시 변경

### 🔧 개선사항

#### AI 모델 변경: gemini-2.5-flash → gemini-2.0-flash

- **변경 이유**: 무료 티어 제한 문제 임시 해결
  - `gemini-2.5-flash`: 일일 20회 제한 ❌
  - `gemini-2.0-flash`: 일일 1,500회 제한 ✅

- **참고**: v0.7.2에서 신규 API 키 발급 후 `gemini-2.5-flash`로 복원

---

## [v0.7.0] - 2026-01-11 📊 AI 분석 기능 추가

### ✨ 새로운 기능 - AI 할 일 분석

사용자의 할 일 목록을 AI가 분석하여 요약, 인사이트, 추천사항을 제공하는 기능 추가!

#### 주요 기능

- **AI 요약 및 분석 섹션**
  - 메인 페이지 상단에 배치
  - "오늘의 요약"과 "이번 주 요약" 탭 전환
  - [AI 요약] 버튼 클릭으로 분석 시작

- **분석 내용**
  - **전체 요약**: 완료율 포함, 친근한 톤의 한 줄 요약
  - **긴급 작업**: 마감 임박 또는 높은 우선순위 작업 (최대 3개)
  - **인사이트**: 시간대별 업무 분포, 카테고리 집중도, 마감일 패턴 등
  - **추천 사항**: 실행 가능한 구체적인 조언 (2-3개)

- **기술 구현**
  - `gemini-2.5-flash` 모델 사용
  - 기존 Gemini API 설정 재활용
  - 사용자별 Supabase 데이터 조회
  - 기간별 필터링 (오늘/이번 주)
  - 로딩 상태 표시 및 에러 처리

#### 새로운 API

**POST** `/api/ai/analyze-todos`

```json
// 요청
{
  "period": "today" | "week"
}

// 응답
{
  "success": true,
  "data": {
    "summary": "총 8개의 할 일 중 5개를 완료하셨네요! 62.5%의 달성률이에요 👏",
    "urgentTasks": ["프로젝트 발표 준비", "보고서 제출"],
    "insights": [
      "오늘 오후 시간대에 할 일이 집중되어 있어요.",
      "업무 카테고리 할 일이 전체의 60%를 차지하네요."
    ],
    "recommendations": [
      "긴급한 '프로젝트 발표 준비'부터 먼저 시작하는 게 좋겠어요.",
      "완료한 할 일이 많네요! 잠깐 휴식하고 남은 작업을 마무리해보세요."
    ]
  }
}
```

#### 새로운 파일

- `types/ai-analysis.ts`: AI 분석 타입 정의
- `app/api/ai/analyze-todos/route.ts`: AI 분석 API Route
- `components/analysis/TodoAnalysis.tsx`: AI 분석 UI 컴포넌트
- `components/analysis/index.ts`: Barrel export

#### 기술 스택

- **AI**: Google Gemini 2.5 Flash
- **UI**: Shadcn/ui (Tabs, Card)
- **상태 관리**: React useState
- **데이터**: Supabase (사용자별 할 일 조회)
- **날짜 처리**: 기존 date utils (`isToday`, `isThisWeek`)

### 📚 특징

- **친근한 톤**: 반말/존댓말 혼용, 이모지 사용
- **데이터 기반**: 실제 할 일 데이터 분석
- **실행 가능**: 구체적이고 실용적인 조언
- **긍정적**: 격려하고 동기부여하는 메시지
- **로딩 상태**: 분석 중 스피너 및 상태 표시
- **에러 처리**: 사용자 친화적 에러 메시지

---

## [v0.6.1] - 2026-01-11 🚫 과거 날짜 검증 추가

### ✨ 새로운 기능

#### 할 일 등록/수정 시 과거 날짜 검증
- **폼 검증 강화**
  - 마감일 선택 시 과거 날짜 체크
  - 과거 날짜 선택 시 에러 메시지 표시
  - 현재 시간 이후만 선택 가능

- **사용자 친화적 메시지**
  - "⚠️ 과거 날짜는 선택할 수 없습니다. 현재 시간 이후로 선택해주세요."
  - 빨간색으로 강조 표시
  - 폼 제출 차단

- **기술 구현**
  - `lib/utils/date.ts`의 `isPast()` 함수 활용
  - `datetime-local` 값을 ISO 문자열로 변환 후 검증
  - 실시간 클라이언트 검증

### 🔧 개선사항

- `TodoForm.tsx`: 과거 날짜 검증 로직 추가
- 날짜 입력 필드에 `border-destructive` 스타일 자동 적용
- 에러 메시지 즉시 표시

---

## [v0.6.0] - 2026-01-11 🛡️ 입력 검증 강화

### ✨ 새로운 기능

#### AI 할 일 생성 API 입력 검증 시스템 구축
- **전처리 (Pre-processing)**
  - 앞뒤 공백 자동 제거
  - 연속된 공백을 하나로 통합
  - 탭, 줄바꿈을 공백으로 변환

- **입력 검증 (Validation)**
  - 최소 길이: 2자
  - 최대 길이: 500자 (기존 1000자에서 축소)
  - 빈 문자열 체크
  - 유효한 문자 포함 확인 (한글, 영문, 숫자)
  - 특수 문자만 입력 차단
  - 이모지만 입력 차단

- **후처리 (Post-processing)**
  - 제목 길이 자동 조정 (2-100자)
  - 과거 날짜 자동 수정 (내일 09:00으로 조정)
  - 필수 필드 기본값 설정
  - 카테고리 중복 제거

- **향상된 오류 응답**
  - 세분화된 HTTP 상태 코드 (400, 401, 408, 413, 429, 500, 503)
  - 사용자 친화적 한글 오류 메시지
  - 재시도 대기 시간 자동 계산 (429 에러)
  - 오류 코드 반환 (`code` 필드)

#### 새로운 유틸리티 함수
- `preprocessInput()`: 입력 텍스트 정리
- `validateInput()`: 입력 검증 및 오류 메시지 반환
- `postprocessResult()`: AI 결과 검증 및 조정

#### 상세 로깅 추가
- 입력 전처리 과정 로그
- AI 생성 전/후 데이터 로그
- 오류 상황별 상세 로그

### 📚 문서 업데이트

- `docs/AI_FEATURE_GUIDE.md`
  - 입력 검증 및 처리 섹션 추가
  - 오류 응답 코드 표 추가
  - 새로운 오류 메시지 가이드
  - 제한사항 업데이트 (2-500자)
  - 문제 해결 섹션 확장

### 🔧 기술 개선

- `date-fns` 라이브러리 추가 (날짜 검증)
- 정규 표현식 최적화
- 타입 안전성 강화
- 성능 개선 (불필요한 처리 제거)

---

## [v0.5.8] - 2026-01-11 ✅

### 🐛 버그 수정 - 우선순위 표시 문제 완전 해결!

#### AI 생성 후 우선순위가 폼에 반영되지 않던 문제 해결
- **문제**: AI가 priority: "high"를 생성했지만, 폼에는 빈 값으로 표시됨
- **근본 원인**: useState의 초기값이 리렌더링 시 계속 재설정되는 문제
- **해결**: useState lazy initialization 사용

```typescript
// ❌ 이전: 리렌더링 시 계속 'medium'으로 초기화
const [priority, setPriority] = useState<TodoPriority>('medium');
useEffect(() => {
  setPriority(initialTodo?.priority || 'medium');
}, [initialTodo]);

// ✅ 현재: 컴포넌트 생성 시 한 번만 초기화
const [priority, setPriority] = useState<TodoPriority>(() => 
  initialTodo?.priority || 'medium'
);
```

#### 추가 개선사항
- 모든 폼 필드에 lazy initialization 적용
- showAiInput 로직 개선 (id 존재 여부로 판단)
- 디버깅 로그 제거 및 코드 정리
- Select 컴포넌트 우선순위 아이콘 복원

#### 테스트 결과
- ✅ "급하게" 키워드 → priority: "high"
- ✅ AI 생성 후 폼에 "높음" 표시
- ✅ Select 드롭다운 정상 작동
- ✅ 저장 후 목록에 빨간색 배지 표시

---

## [v0.5.7] - 2026-01-11

### 🐛 버그 수정

#### 할 일 생성 시 인증 오류 해결
- **문제**: "로그인이 필요합니다" 오류 발생
- **원인**: `getUser()` 호출 시 세션 정보가 제대로 전달되지 않음
- **해결**: 
  - `getUser()` → `getSession()` 으로 변경
  - 세션에서 user 정보 추출
  - 더 자세한 오류 메시지 추가

```typescript
// ❌ 이전: getUser() 사용
const { data: { user }, error } = await supabase.auth.getUser();

// ✅ 현재: getSession() 사용
const { data: { session }, error } = await supabase.auth.getSession();
const user = session?.user;
```

---

## [v0.5.6] - 2026-01-11

### 🐛 버그 수정 ✅ 완료

#### AI 생성 후 우선순위 표시 문제 해결
- **문제**: AI 생성 후 폼에서 우선순위가 "우선순위 선택"으로 표시됨
- **원인**: Select 컴포넌트의 SelectValue가 placeholder만 표시하고 실제 값을 렌더링하지 않음
- **해결**: 
  - SelectValue 내부에 조건부 렌더링 추가
  - priority 값에 따라 "높음", "보통", "낮음" 텍스트 표시
  - 디버깅 로그 추가 (onValueChange)

#### 변경 사항
```tsx
// ❌ 이전: placeholder만 표시
<SelectValue placeholder="우선순위 선택" />

// ✅ 현재: 실제 값 표시
<SelectValue placeholder="우선순위 선택">
  {priority === 'high' && '높음'}
  {priority === 'medium' && '보통'}
  {priority === 'low' && '낮음'}
</SelectValue>
```

#### 테스트 결과
- ✅ AI 생성 시 priority: "high" → 폼에 "높음" 표시
- ✅ 콘솔 로그에서 priority 값 확인됨
- ✅ Select 드롭다운 정상 작동

---

## [v0.5.5] - 2026-01-11

### 🐛 버그 수정

#### 우선순위 판단 정확도 개선 ⚠️ 중요!
- **문제**: "급하게", "중요한" 등의 키워드가 있어도 우선순위가 높음으로 설정되지 않음
- **해결**: 
  - 우선순위 키워드 강조 및 확장
  - "급하게", "급해", "급히", "급함" 추가
  - "당장", "즉시", "곧바로" 추가
  - 프롬프트에 우선순위 판단 규칙 강조 (⚠️ 표시)
  - 예시 추가: "내일 아침에 급하게 보고서 제출하기" → high

#### 우선순위 키워드 확장

**high (높음):**
- "급하게", "급해", "급히", "급함"
- "중요한", "중요", "중요하게"
- "빨리", "빠르게", "서둘러"
- "꼭", "반드시", "필수"
- "긴급", "긴급히", "시급", "시급하게"
- "당장", "즉시", "곧바로"

**테스트 케이스:**
- "급하게 보고서 제출" → high ✅
- "내일 아침에 급하게 보고서 제출하기" → high ✅
- "중요한 회의 준비" → high ✅
- "빨리 버그 수정" → high ✅

---

## [v0.5.4] - 2026-01-11

### ✨ 기능 개선

#### AI 프롬프트 대폭 개선
- **구조화된 규칙 적용**
  - 날짜 처리 규칙 명확화 (오늘/내일/모레/이번 주/다음 주)
  - 시간 처리 규칙 추가 (아침/점심/오후/저녁/밤)
  - 우선순위 키워드 체계화 (급하게/중요한/여유롭게 등)
  - 카테고리 분류 키워드 명확화

- **새로운 카테고리 추가**
  - "건강" 카테고리 추가 (운동, 병원, 건강 관련)
  - 카테고리: 업무, 개인, 건강, 학습, 기타

- **프롬프트 가독성 향상**
  - 표 형식으로 규칙 정리
  - 예시 코드 블록 추가
  - 중요 사항 강조

#### 날짜/시간 처리 규칙

**날짜:**
- 오늘 → 현재 날짜
- 내일 → 현재 날짜 + 1일
- 모레 → 현재 날짜 + 2일
- 이번 주 금요일 → 가장 가까운 금요일
- 다음 주 월요일 → 다음 주의 월요일

**시간:**
- 아침 → 09:00
- 점심 → 12:00
- 오후 → 14:00
- 저녁 → 18:00
- 밤 → 21:00

#### 우선순위 키워드

- **high**: "급하게", "중요한", "빨리", "꼭", "반드시"
- **medium**: "보통", "적당히", 키워드 없음
- **low**: "여유롭게", "천천히", "언젠가"

#### 카테고리 분류 키워드

- **업무**: "회의", "보고서", "프로젝트", "업무"
- **개인**: "쇼핑", "친구", "가족", "개인"
- **건강**: "운동", "병원", "건강", "요가"
- **학습**: "공부", "책", "강의", "학습"

---

## [v0.5.3] - 2026-01-11

### 🔧 설정 변경

#### AI 모델 업데이트
- **AI 모델**: `gemini-2.0-flash` → `gemini-2.5-flash`
  - Gemini 2.5 최신 버전으로 업데이트
  - 향상된 성능과 정확도
  - 더 나은 자연어 이해 능력

### 🐛 버그 수정

#### TodoForm 버튼 텍스트 수정
- **AI 생성 후 버튼**: "수정하기" → "추가하기"
  - AI로 할 일 생성 후 폼에 "추가하기" 버튼 표시
  - `initialTodo.id`가 있을 때만 "수정하기"로 표시
  - 사용자 경험 개선

---

## [v0.5.2] - 2026-01-11

### 🔧 설정 변경

#### AI 모델 재변경
- **AI 모델**: `gemini-1.5-flash-latest` → `gemini-2.0-flash`
  - 이전에 정상 동작했던 Gemini 2.0 안정 버전으로 복원
  - 실험용 모델(`-exp`)이 아닌 정식 릴리즈 모델
  - 더 나은 성능과 안정성

---

## [v0.5.1] - 2026-01-11

### 🐛 버그 수정

#### AI 모델 변경 및 오류 처리 개선
- **AI 모델 변경**: `gemini-2.0-flash-exp` → `gemini-1.5-flash-latest` → `gemini-2.0-flash`
  - 실험용 모델에서 안정적인 프로덕션 모델로 변경
  - 할당량 제한 완화 (일일 1,500회)
  - 더 안정적인 응답 속도

- **오류 메시지 개선**
  - 할당량 초과 시 재시도 대기 시간 표시
  - 모델 관련 오류 메시지 추가
  - 입력 길이 초과 오류 메시지 추가
  - 더 명확한 한글 안내 메시지

- **메인 페이지 AI 다이얼로그 구현**
  - "준비 중입니다..." → 실제 AI 입력 UI로 교체
  - 자연어 입력 필드 추가
  - AI 생성 후 확인/수정 화면 추가
  - 로딩 상태 및 취소 기능 구현

### 📚 문서 추가

- **docs/AI_TROUBLESHOOTING.md**
  - 할당량 초과 오류 해결 가이드
  - API 키 오류 해결 방법
  - 네트워크 및 모델 오류 해결
  - 디버깅 팁 및 FAQ

### 🔧 변경된 사항

- **app/api/ai/generate-todo/route.ts**
  - 모델 변경: `gemini-1.5-flash-latest` 사용
  - 오류 메시지 상세화
  - 재시도 시간 추출 로직 추가

- **app/page.tsx**
  - AI 다이얼로그 완전 구현
  - 2단계 UI (입력 → 확인/수정)
  - 상태 관리 추가

### 📊 무료 티어 할당량

| 항목 | 제한 |
|------|------|
| 분당 요청 | 15회 |
| 일일 요청 | 1,500회 |
| 분당 토큰 | 1,000,000 |

---

## [v0.5.0] - 2026-01-11 🤖

### ✨ 새로운 기능

#### AI 할 일 생성 기능 구현
- **자연어 입력으로 할 일 자동 생성**
  - Google Gemini 2.0 Flash API 연동
  - AI SDK를 통한 구조화된 데이터 생성
  - 제목, 설명, 마감일, 우선순위, 카테고리 자동 추출

- **스마트 날짜/시간 해석**
  - 상대적 표현 지원: "내일", "다음 주 월요일" 등
  - 시간 표현 자동 변환: "오후 3시" → 15:00
  - 시간 누락 시 기본값 09:00 적용
  - 한국 시간(UTC+9) 정확한 처리

- **지능형 우선순위 판단**
  - "긴급", "중요", "급함" → high
  - 일반적인 표현 → medium
  - "여유", "나중에" → low

- **자동 카테고리 분류**
  - 업무: 회의, 보고서, 프로젝트 등
  - 개인: 운동, 취미, 가족 등
  - 학습: 공부, 강의, 자격증 등
  - 기타: 나머지
  - 복수 카테고리 지원

### 🎨 UI/UX 개선

- **TodoForm에 AI 입력 모드 추가**
  - 자연어 입력 필드 (Sparkles 아이콘)
  - AI 생성 중 로딩 상태 표시
  - 직접 입력 모드 전환 버튼
  - 생성 후 수정 가능한 폼

- **사용자 피드백 강화**
  - 성공 메시지: "AI가 할 일을 생성했습니다!"
  - 오류 메시지: 사용자 친화적 한글 메시지
  - 입력 힌트: 예시 및 가이드 제공

### 🔧 기술 구현

- **API Route 생성**
  - `POST /api/ai/generate-todo`
  - 입력 검증 (최대 1,000자)
  - Zod 스키마 검증
  - 상세한 오류 처리

- **AI 프롬프트 엔지니어링**
  - 현재 날짜/시간 컨텍스트 제공
  - 명확한 규칙 및 예시 포함
  - 한국어 최적화

- **타입 안정성**
  - `types/ai.ts` 추가
  - API 요청/응답 타입 정의
  - TypeScript strict mode 준수

### 📦 새로운 파일

- **app/api/ai/generate-todo/route.ts**
  - AI 할 일 생성 API 엔드포인트
  - Gemini 2.0 Flash 연동
  - 오류 처리 및 검증

- **types/ai.ts**
  - AI 기능 관련 타입 정의
  - API 요청/응답 인터페이스

- **docs/AI_FEATURE_GUIDE.md**
  - AI 기능 완벽 가이드
  - 사용 방법 및 예시
  - 문제 해결 가이드

### 📚 문서 업데이트

- **SETUP.md**
  - Google AI API 키 발급 가이드 추가
  - 환경 변수 설정 업데이트

- **README.md**
  - AI 기능 소개 추가
  - 주요 기능 목록 업데이트
  - 기술 스택 업데이트

### 🔐 환경 변수

새로운 환경 변수 추가:
```bash
GOOGLE_GENERATIVE_AI_API_KEY=your-api-key
```

### 💡 사용 예시

**입력:**
```
내일 오후 3시까지 중요한 팀 회의 준비하기
```

**AI 생성 결과:**
- 제목: "팀 회의 준비"
- 마감일: 2026-01-12 15:00 (KST)
- 우선순위: 높음
- 카테고리: 업무

### ⚠️ 제한사항

- 무료 할당량: 월 60회 요청
- 입력 길이: 최대 1,000자
- 지원 언어: 한국어 (영어도 가능)
- 평균 응답 시간: 2-3초

---

## [v0.4.3] - 2026-01-04

### 🐛 버그 수정

#### 타임존 처리 문제 해결
- **문제**: 마감일 입력 시 DB에는 정상 저장되지만 브라우저에서 다른 시간으로 표시
- **원인**: `datetime-local` input과 UTC 타임스탬프 간 변환 누락
- **해결**:
  - 날짜 유틸리티 함수 생성 (`lib/utils/date.ts`)
  - `toDatetimeLocal()`: UTC → 로컬 타임존 변환 (표시용)
  - `fromDatetimeLocal()`: 로컬 → UTC 변환 (저장용)
  - `formatDate()`: 한국어 날짜 포맷팅
  - `isPast()`: 과거 날짜 확인
  - `getDaysRemaining()`: 남은 일수 계산

### 🔧 변경된 사항

- **components/todo/TodoForm.tsx**
  - 수정 모드: `toDatetimeLocal()`로 UTC → 로컬 변환
  - 제출 시: `fromDatetimeLocal()`로 로컬 → UTC 변환
  - 사용자가 입력한 시간 그대로 저장/표시

- **components/todo/TodoCard.tsx**
  - `formatDate()`로 날짜 포맷팅 (date-fns 제거)
  - `isPast()`로 지연 여부 확인
  - 로컬 타임존으로 정확한 시간 표시

### 📦 새로운 파일

- **lib/utils/date.ts**
  - 타임존 변환 유틸리티 함수
  - datetime-local ↔ ISO 8601 변환
  - 한국어 날짜 포맷팅
  - 과거/미래 날짜 판별

- **lib/utils/README.md**
  - 날짜 유틸리티 완벽 가이드
  - 타임존 처리 원리 설명
  - 사용 예시 및 테스트 방법

### 💡 타임존 처리 흐름

```
사용자 입력 (KST)
  ↓ fromDatetimeLocal()
UTC 저장 (DB)
  ↓ toDatetimeLocal() / formatDate()
로컬 표시 (KST)
```

**예시:**
- 입력: 2026-01-05 오후 2시 30분 (KST)
- 저장: 2026-01-05T05:30:00.000Z (UTC)
- 표시: 2026년 01월 05일 14:30 (KST)

---

## [v0.4.2] - 2026-01-04

### 🐛 버그 수정

#### updated_at 컬럼 누락 해결
- **문제**: "Could not find the 'updated_at' column of 'todos' in the schema cache" 오류
- **원인**: todos 테이블에 updated_at 컬럼이 정의되지 않음
- **해결**: 
  - schema.sql에 updated_at 컬럼 추가
  - 트리거로 자동 갱신 설정
  - types/todo.ts에 updated_at 타입 추가
  - lib/api/todos.ts에서 수동 설정 제거 (트리거가 자동 처리)

### 📦 새로운 파일

- **supabase/migration_add_updated_at.sql**
  - 기존 데이터베이스에 updated_at 추가를 위한 마이그레이션 스크립트
  - 컬럼, 함수, 트리거, 인덱스 모두 포함
  - 안전한 실행 (이미 있으면 스킵)

- **docs/DATABASE_MIGRATION.md**
  - 마이그레이션 완벽 가이드
  - 3가지 옵션 제공 (스크립트/수동/재생성)
  - 확인 및 문제 해결 방법
  - 롤백 가이드

### 🔧 변경된 사항

- **supabase/schema.sql**
  - todos 테이블에 updated_at 컬럼 추가
  - update_updated_at() 함수 생성
  - update_todos_updated_at 트리거 생성
  - updated_at 인덱스 추가

- **types/todo.ts**
  - Todo 인터페이스에 updated_at 추가
  - CreateTodoInput에서 updated_at 제외
  - UpdateTodoInput에서 updated_at 제외

- **lib/api/todos.ts**
  - updateTodo에서 updated_at 수동 설정 제거 (트리거가 자동 처리)
  - toggleTodoComplete에서 updated_at 수동 설정 제거

---

## [v0.4.1] - 2026-01-04

### 🐛 버그 수정 및 UX 개선

#### 로그인 에러 핸들링 개선
- **상세 에러 로그**: 개발 환경에서 Supabase 에러 상세 정보 콘솔 출력
- **개선된 에러 메시지**: "Invalid login credentials" 오류 시 회원가입 안내 추가
- **사용자 가이드**: 처음 이용자를 위한 회원가입 링크 강조
- **개발 모드 알림**: 로그인 페이지에 디버깅 안내 추가

### 📝 문서

- **docs/LOGIN_TROUBLESHOOTING.md** (신규)
  - "Invalid login credentials" 완벽 해결 가이드
  - 7가지 원인 및 해결 방법
  - 테스트 계정 생성 방법
  - 디버깅 방법

- **README.md** (업데이트)
  - 로그인 문제 해결 섹션 추가
  - 문서 링크에 LOGIN_TROUBLESHOOTING.md 추가

- **app/login/page.tsx** (개선)
  - 회원가입 링크 시각적 강조
  - 개발 모드 안내 메시지
  - 더 상세한 에러 메시지

---

## [v0.4.0] - 2026-01-04

### ✨ 추가된 기능

#### Supabase CRUD 기능 완전 구현
- **할 일 생성 (Create)**
  - Supabase `todos` 테이블에 실제 저장
  - 현재 로그인한 사용자의 `user_id` 자동 설정
  - 생성 후 즉시 목록에 반영

- **할 일 조회 (Read)**
  - RLS 정책에 의해 본인 데이터만 조회
  - 최근 생성 순으로 기본 정렬
  - 실시간 데이터 로드

- **할 일 수정 (Update)**
  - 제목, 설명, 마감일, 우선순위, 카테고리 수정 가능
  - 완료/미완료 상태 토글 기능
  - 본인 소유 할 일만 수정 가능 (RLS)

- **할 일 삭제 (Delete)**
  - 확인 다이얼로그 표시
  - 본인 소유 할 일만 삭제 가능 (RLS)
  - 삭제 후 목록 자동 갱신

- **검색/필터/정렬**
  - 제목 및 설명 검색
  - 완료/미완료/기한 초과 상태 필터
  - 우선순위 필터
  - 카테고리 필터
  - 생성일/마감일/우선순위/제목 정렬

### 🔧 변경된 사항

- **app/page.tsx**
  - Mock 데이터 제거
  - Supabase API 연동
  - `useAuth()` 훅으로 사용자 인증 확인
  - `toast` 알림으로 사용자 피드백 개선
  - 로딩 상태 관리

### 📦 새로운 파일

- **lib/api/todos.ts**
  - 할 일 CRUD API 함수 모음
  - `fetchTodos`: 목록 조회
  - `createTodo`: 생성
  - `updateTodo`: 수정
  - `toggleTodoComplete`: 완료 상태 토글
  - `deleteTodo`: 삭제
  - `fetchFilteredTodos`: 검색/필터/정렬 조회

- **lib/api/README.md**
  - API 함수 사용 가이드
  - 에러 처리 방법
  - 사용 예시

- **supabase/indexes.sql**
  - 성능 최적화를 위한 인덱스
  - `user_id`, `created_date`, `due_date` 인덱스
  - 복합 인덱스 (자주 사용되는 조합)
  - 텍스트 검색 인덱스 (pg_trgm)

### 📝 에러 처리

- 인증 오류: "로그인이 필요합니다."
- 권한 오류: "본인의 할 일만 수정/삭제할 수 있습니다."
- 네트워크 오류: "할 일을 불러오는 데 실패했습니다."
- Toast 알림으로 사용자 친화적 피드백

### ⚡ 성능 최적화

- 인덱스를 통한 쿼리 속도 향상
- RLS 정책으로 자동 필터링
- 선택적 필드 조회 지원
- pg_trgm으로 텍스트 검색 최적화

---

## [v0.3.1] - 2026-01-04

### 🐛 버그 수정

#### ERR_TOO_MANY_REDIRECTS 해결
- **Middleware 경로 체크 로직 개선**
  - 공개 경로를 먼저 체크하도록 변경 (early return)
  - `/`가 보호된 경로여서 `/login`, `/signup`도 매치되던 문제 해결
  - 무한 리다이렉트 루프 방지

### 📝 문서

- **docs/TROUBLESHOOTING.md** (신규)
  - 일반적인 문제 및 해결 방법 정리
  - ERR_TOO_MANY_REDIRECTS 상세 가이드
  - 인증, Middleware, Supabase, Next.js 관련 문제 해결

- **docs/AUTH_GUIDE.md** (업데이트)
  - Middleware 설정 예제 개선

---

## [v0.3.0] - 2026-01-04

### ✨ 추가된 기능

#### 인증 상태 관리 시스템
- **Middleware 기반 라우트 보호**
  - 비로그인 사용자의 보호된 페이지 접근 시 자동 로그인 페이지 리다이렉트
  - 로그인 사용자의 로그인/회원가입 페이지 접근 시 자동 메인 페이지 리다이렉트
  - `redirectTo` 파라미터를 통한 원하는 페이지로의 리다이렉트 지원
  - 세션 자동 갱신

- **AuthProvider (React Context)**
  - 실시간 인증 상태 추적 및 구독
  - `useAuth()` 훅을 통한 전역 사용자 정보 접근
  - 로그인/로그아웃 이벤트 자동 처리
  - 다른 탭에서의 인증 상태 변화 감지

- **Header 컴포넌트 개선**
  - `useAuth()` 훅을 사용한 실시간 사용자 정보 표시
  - Props 의존성 제거로 더 간단한 사용법
  - 로그아웃 시 자동 리다이렉트 처리

### 🔧 변경된 사항

- **app/layout.tsx**
  - `AuthProvider`로 전체 앱 래핑
  - 메타데이터 업데이트 (title, description, lang)
  - `Toaster` 컴포넌트 추가

- **app/login/page.tsx**
  - `redirectTo` 파라미터 처리 로직 추가
  - 로그인 성공 시 원래 접근하려던 페이지로 이동

- **app/signup/page.tsx**
  - `redirectTo` 파라미터 처리 로직 추가
  - 회원가입 성공 시 원래 접근하려던 페이지로 이동

- **app/page.tsx**
  - Header 컴포넌트에 props 전달 제거
  - 불필요한 로그아웃 핸들러 제거
  - AuthProvider에서 자동으로 인증 상태 관리

- **components/layout/Header.tsx**
  - `useAuth()` 훅 사용으로 전환
  - Props 제거 (userName, userEmail, onLogout)
  - 실시간 사용자 정보 표시
  - 로그아웃 처리 간소화

### 📝 문서

- **docs/AUTH_GUIDE.md** (신규)
  - 인증 시스템 전체 가이드
  - 구성 요소 및 동작 흐름 설명
  - 구현 상세 및 사용 예시
  - 문제 해결 가이드

- **components/providers/README.md** (신규)
  - AuthProvider 사용법
  - useAuth 훅 API 문서
  - 실제 사용 예시 및 주의사항

- **CHANGELOG.md** (신규)
  - 프로젝트 변경 이력 관리

### 🔒 보안

- Middleware를 통한 라우트 접근 제어 강화
- 세션 자동 갱신으로 보안 유지
- RLS 정책 적용 (schema.sql)

---

## [v0.2.0] - 2026-01-03

### ✨ 추가된 기능

#### 인증 기능
- **회원가입**
  - 이메일, 비밀번호, 이름 입력
  - 이메일 확인 플로우 지원
  - user_metadata에 이름 저장

- **로그인**
  - 이메일/비밀번호 기반 로그인
  - 에러 핸들링 및 사용자 친화적 메시지
  - 로딩 상태 표시

- **로그아웃**
  - lib/auth/logout.ts 유틸리티 함수
  - 세션 해제 및 리다이렉트

#### Supabase 통합
- **클라이언트 설정**
  - 서버 컴포넌트용 클라이언트 (lib/supabase/server.ts)
  - 클라이언트 컴포넌트용 클라이언트 (lib/supabase/client.ts)
  - Middleware용 클라이언트 (lib/supabase/middleware.ts)

- **데이터베이스 스키마**
  - profiles 테이블 (사용자 프로필)
  - todos 테이블 (할 일)
  - RLS 정책 설정
  - 트리거 및 함수 구현

### 🔧 변경된 사항

- **docs/PRD.md**
  - 데이터베이스 설계에 profiles 테이블 추가
  - user_metadata 사용 가이드 추가

- **환경 변수**
  - NEXT_PUBLIC_SUPABASE_ANON_KEY와 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY 모두 지원
  - 유연한 환경 변수 처리

### 📝 문서

- **lib/supabase/README.md**
  - Supabase 클라이언트 사용 가이드
  - 서버/클라이언트 환경별 사용법

- **lib/supabase/QUICKSTART.md**
  - 빠른 시작 가이드
  - 환경 설정 방법

- **SETUP.md**
  - 프로젝트 설정 가이드
  - 문제 해결 방법

- **lib/auth/README.md**
  - 인증 유틸리티 사용법

---

## [v0.1.0] - 2026-01-02

### ✨ 초기 구현

#### UI 컴포넌트
- **Todo 컴포넌트**
  - TodoCard: 할 일 카드
  - TodoList: 할 일 목록
  - TodoForm: 할 일 추가/편집 폼

- **Layout 컴포넌트**
  - Header: 상단 헤더
  - Toolbar: 검색, 필터, 정렬

- **인증 페이지**
  - 로그인 페이지 (app/login/page.tsx)
  - 회원가입 페이지 (app/signup/page.tsx)

#### 스타일링
- **브랜드 컬러 적용**
  - Smart Blue 컬러 팔레트
  - 라이트/다크 모드 지원

#### 문서
- **.cursor/rules/project-rules.mdc**
  - 프로젝트 개발 규칙 정의
  - 코딩 스타일 가이드
  - UX 규칙

- **docs/PRD.md**
  - 제품 요구사항 정의
  - 기능 명세
  - 기술 스택

---

## 범례

- ✨ 새로운 기능
- 🔧 변경된 사항
- 🐛 버그 수정
- 📝 문서
- 🔒 보안
- 🎨 UI/스타일
- ⚡ 성능 개선
- ♻️ 리팩토링
- 🗑️ 제거된 기능

