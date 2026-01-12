# 🛡️ AI 할 일 생성 API 입력 검증 가이드

AI 할 일 생성 API (`POST /api/ai/generate-todo`)의 입력 검증 시스템에 대한 상세 가이드입니다.

## 📋 목차

1. [입력 검증 개요](#입력-검증-개요)
2. [전처리 (Pre-processing)](#전처리-pre-processing)
3. [입력 검증 (Validation)](#입력-검증-validation)
4. [후처리 (Post-processing)](#후처리-post-processing)
5. [오류 응답](#오류-응답)
6. [테스트 예시](#테스트-예시)

---

## 🎯 입력 검증 개요

API는 3단계 검증 시스템을 통해 안정적이고 정확한 AI 할 일 생성을 보장합니다:

```
사용자 입력
    ↓
1. 전처리 (Pre-processing)
    - 공백 정리
    - 특수 문자 정규화
    ↓
2. 입력 검증 (Validation)
    - 길이 검증
    - 형식 검증
    - 내용 검증
    ↓
3. AI 처리
    ↓
4. 후처리 (Post-processing)
    - 데이터 검증
    - 자동 조정
    - 기본값 설정
    ↓
응답
```

---

## 🧹 전처리 (Pre-processing)

### 처리 과정

사용자 입력은 AI에 전달되기 전에 자동으로 정리됩니다:

1. **앞뒤 공백 제거**
   ```javascript
   "   내일 회의   " → "내일 회의"
   ```

2. **연속된 공백을 하나로 통합**
   ```javascript
   "내일    오후     3시" → "내일 오후 3시"
   ```

3. **탭, 줄바꿈을 공백으로 변환**
   ```javascript
   "내일\n오후\t3시" → "내일 오후 3시"
   ```

### 예시

**입력:**
```
"   내일     오후    3시    
   중요한    회의   \n\n  "
```

**전처리 후:**
```
"내일 오후 3시 중요한 회의"
```

---

## ✅ 입력 검증 (Validation)

### 검증 규칙

| 규칙 | 조건 | 오류 메시지 |
|------|------|-------------|
| **빈 문자열** | 공백만 있거나 빈 문자열 | "할 일 내용이 비어있습니다." |
| **최소 길이** | 2자 미만 | "최소 2자 이상 입력해주세요." |
| **최대 길이** | 500자 초과 | "입력이 너무 깁니다. (최대 500자)" |
| **유효 문자** | 한글, 영문, 숫자 없음 | "유효한 텍스트를 입력해주세요." |
| **이모지만 입력** | 이모지만 있는 경우 | "이모지만 입력할 수 없습니다. 텍스트를 함께 입력해주세요." |

### 검증 예시

#### ✅ 유효한 입력

```javascript
// 최소 길이 통과
"운동" // 2자 ✓

// 정상 입력
"내일 오후 3시 회의 준비" ✓

// 이모지 포함 (텍스트와 함께)
"급하게 보고서 제출 📄" ✓

// 숫자 포함
"1시간 안에 버그 수정" ✓
```

#### ❌ 유효하지 않은 입력

```javascript
// 너무 짧음
"ㅇ" // 1자 ✗
→ "최소 2자 이상 입력해주세요."

// 빈 문자열
"   " // 공백만 ✗
→ "할 일 내용이 비어있습니다."

// 특수 문자만
"!!!@@@###" ✗
→ "유효한 텍스트를 입력해주세요."

// 이모지만
"😀😎🎉" ✗
→ "이모지만 입력할 수 없습니다. 텍스트를 함께 입력해주세요."

// 너무 긴 입력 (500자 초과)
"가".repeat(501) ✗
→ "입력이 너무 깁니다. (최대 500자)"
```

---

## 🔧 후처리 (Post-processing)

AI가 생성한 결과는 후처리를 거쳐 안전하고 일관된 데이터로 변환됩니다.

### 1. 제목 검증 및 조정

#### 최소 길이 (2자)
```javascript
// AI 응답: { title: "회" }
// 후처리: { title: "새 할 일" }
```

#### 최대 길이 (100자)
```javascript
// AI 응답: { title: "A".repeat(150) }
// 후처리: { title: "A".repeat(100) + "..." }
```

#### 제목 누락
```javascript
// AI 응답: { title: "" }
// 후처리: { title: "새 할 일" }
```

### 2. 날짜 검증 및 조정

#### 과거 날짜 자동 조정
```javascript
// 현재: 2026-01-11
// AI 응답: { due_date: "2026-01-10T15:00:00+09:00" } // 어제
// 후처리: { due_date: "2026-01-12T09:00:00+09:00" } // 내일 09:00

⚠️ 과거 날짜 감지, 내일로 자동 조정
```

#### 잘못된 날짜 형식
```javascript
// AI 응답: { due_date: "invalid-date" }
// 후처리: { due_date: undefined }
```

### 3. 필수 필드 기본값 설정

#### 우선순위 누락
```javascript
// AI 응답: { priority: null }
// 후처리: { priority: "medium" }
```

#### 카테고리 누락
```javascript
// AI 응답: { category: [] }
// 후처리: { category: ["기타"] }
```

#### 카테고리 중복 제거
```javascript
// AI 응답: { category: ["업무", "업무", "학습"] }
// 후처리: { category: ["업무", "학습"] }
```

### 4. 설명 정리

```javascript
// AI 응답: { description: "   " }
// 후처리: { description: undefined }

// AI 응답: { description: "  상세 내용  " }
// 후처리: { description: "상세 내용" }
```

---

## 🚨 오류 응답

### HTTP 상태 코드

| 코드 | 의미 | 일반적인 원인 |
|------|------|----------------|
| **200** | 성공 | 정상 처리 |
| **400** | 잘못된 요청 | 입력 검증 실패 |
| **401** | 인증 실패 | API 키 오류 |
| **408** | 타임아웃 | 요청 시간 초과 |
| **413** | 데이터 초과 | 입력 길이 초과 |
| **429** | 할당량 초과 | API 호출 한도 초과 |
| **500** | 서버 오류 | 내부 처리 오류 |
| **503** | 서비스 장애 | AI 서비스 접근 불가 |

### 오류 응답 형식

```json
{
  "success": false,
  "error": "사용자 친화적 오류 메시지",
  "code": 400
}
```

### 오류 메시지 예시

#### 400: 잘못된 입력
```json
{
  "success": false,
  "error": "최소 2자 이상 입력해주세요.",
  "code": 400
}
```

#### 413: 입력 초과
```json
{
  "success": false,
  "error": "입력이 너무 깁니다. 500자 이내로 입력해주세요.",
  "code": 413
}
```

#### 429: 할당량 초과
```json
{
  "success": false,
  "error": "AI 서비스 사용량이 초과되었습니다. 💡 60초 후에 다시 시도해주세요.",
  "code": 429
}
```

#### 503: 서비스 장애
```json
{
  "success": false,
  "error": "🌐 AI 서비스에 일시적으로 접근할 수 없습니다. 잠시 후 다시 시도해주세요.",
  "code": 503
}
```

---

## 🧪 테스트 예시

### cURL을 사용한 테스트

#### 정상 요청
```bash
curl -X POST http://localhost:3000/api/ai/generate-todo \
  -H "Content-Type: application/json" \
  -d '{"text":"내일 오후 3시 회의 준비"}'
```

**응답 (200):**
```json
{
  "success": true,
  "data": {
    "title": "회의 준비",
    "due_date": "2026-01-12T15:00:00+09:00",
    "priority": "medium",
    "category": ["업무"]
  }
}
```

#### 입력이 너무 짧음
```bash
curl -X POST http://localhost:3000/api/ai/generate-todo \
  -H "Content-Type: application/json" \
  -d '{"text":"ㅇ"}'
```

**응답 (400):**
```json
{
  "success": false,
  "error": "최소 2자 이상 입력해주세요.",
  "code": 400
}
```

#### 입력이 너무 길음
```bash
curl -X POST http://localhost:3000/api/ai/generate-todo \
  -H "Content-Type: application/json" \
  -d "{\"text\":\"$(printf 'a%.0s' {1..600})\"}"
```

**응답 (400):**
```json
{
  "success": false,
  "error": "입력이 너무 깁니다. (최대 500자)",
  "code": 400
}
```

#### 특수 문자만 입력
```bash
curl -X POST http://localhost:3000/api/ai/generate-todo \
  -H "Content-Type: application/json" \
  -d '{"text":"!@#$%^&*()"}'
```

**응답 (400):**
```json
{
  "success": false,
  "error": "유효한 텍스트를 입력해주세요.",
  "code": 400
}
```

#### 이모지만 입력
```bash
curl -X POST http://localhost:3000/api/ai/generate-todo \
  -H "Content-Type: application/json" \
  -d '{"text":"😀😎🎉"}'
```

**응답 (400):**
```json
{
  "success": false,
  "error": "이모지만 입력할 수 없습니다. 텍스트를 함께 입력해주세요.",
  "code": 400
}
```

### JavaScript Fetch를 사용한 테스트

```javascript
// 브라우저 콘솔에서 실행
async function testAI(text) {
  try {
    const response = await fetch('/api/ai/generate-todo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    
    const result = await response.json();
    
    console.log('Status:', response.status);
    console.log('Result:', result);
    
    return result;
  } catch (error) {
    console.error('Error:', error);
  }
}

// 테스트 실행
await testAI('내일 오후 3시 회의 준비'); // 성공
await testAI('ㅇ'); // 400: 너무 짧음
await testAI('a'.repeat(600)); // 400: 너무 김
await testAI('!@#$'); // 400: 유효하지 않은 문자
await testAI('😀😎'); // 400: 이모지만
```

---

## 📊 검증 흐름도

```
사용자 입력
    ↓
타입 체크 (string?)
    ↓ NO → 400: "할 일 내용을 입력해주세요."
    ↓ YES
전처리 (공백 정리)
    ↓
길이 체크 (2-500자?)
    ↓ NO → 400: "최소 2자..." / "입력이 너무 깁니다..."
    ↓ YES
유효 문자 체크 (한/영/숫자 포함?)
    ↓ NO → 400: "유효한 텍스트를..."
    ↓ YES
이모지만 체크
    ↓ YES → 400: "이모지만 입력할 수 없습니다..."
    ↓ NO
AI 처리
    ↓ ERROR → 500/429/503/...
    ↓ SUCCESS
후처리
    - 제목 조정
    - 날짜 검증
    - 기본값 설정
    ↓
200: 성공 응답
```

---

## 🔍 디버깅

### 로그 확인

개발 서버에서 다음 로그를 확인할 수 있습니다:

```bash
# 입력 전처리
📝 입력 전처리: {
  원본: "   내일    회의   ",
  처리후: "내일 회의",
  길이: 5
}

# AI 생성 시작
🤖 AI 생성 시작: {
  입력: "내일 회의",
  현재시간: "2026-01-11T15:30:00"
}

# AI 생성 완료
✅ AI 생성 완료 (원본): {
  title: "회의",
  priority: "medium",
  ...
}

# 후처리 완료
✨ 후처리 완료: {
  title: "새 할 일", // "회" → "새 할 일" (최소 길이)
  priority: "medium",
  category: ["기타"], // 기본값 설정
  ...
}

# 과거 날짜 자동 조정
⚠️ 과거 날짜 감지, 내일로 자동 조정: 2026-01-12T09:00:00+09:00
```

### 오류 로그

```bash
# 입력 검증 실패 (로그 없음, 즉시 400 반환)

# AI 처리 실패
❌ AI 할 일 생성 오류: Error: ...
```

---

## 💡 권장사항

### ✅ DO (추천)

- 명확하고 구체적인 텍스트 입력
- 2-500자 범위 유지
- 날짜와 시간을 명시적으로 표현
- AI 생성 후 반드시 결과 확인

### ❌ DON'T (비추천)

- 특수 문자만 입력
- 이모지만 입력
- 500자 초과 긴 문장
- 여러 할 일을 한 번에 입력

---

## 📚 관련 문서

- [AI 기능 가이드](./AI_FEATURE_GUIDE.md)
- [AI 문제 해결](./AI_TROUBLESHOOTING.md)
- [API 함수 가이드](../lib/api/README.md)

---

**업데이트**: 2026-01-11  
**버전**: 1.0.0
