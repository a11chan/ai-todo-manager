# 🐛 AI 기능 문제 해결 가이드

AI 할 일 생성 기능 사용 중 발생할 수 있는 오류와 해결 방법입니다.

## 📋 목차

1. [할당량 초과 오류](#할당량-초과-오류)
2. [API 키 오류](#api-키-오류)
3. [네트워크 오류](#네트워크-오류)
4. [모델 오류](#모델-오류)
5. [일반적인 문제](#일반적인-문제)

---

## 🚨 할당량 초과 오류

### 오류 메시지
```
AI 서비스 사용량이 초과되었습니다. XX초 후에 다시 시도해주세요.
```

또는 콘솔에:
```
Error: You exceeded your current quota
Status: 429 (RESOURCE_EXHAUSTED)
Quota exceeded for metric: generativelanguage.googleapis.com/...
```

### 원인

Google Gemini API의 무료 티어 할당량을 초과했습니다.

**무료 티어 제한 (Gemini 1.5 Flash):**
- **분당 요청**: 15회
- **일일 요청**: 1,500회
- **분당 토큰**: 1,000,000 토큰

### 해결 방법

#### 방법 1: 잠시 대기 (권장) ⏰

오류 메시지에 표시된 시간만큼 기다린 후 다시 시도하세요.

```
예: "60초 후에 다시 시도해주세요."
→ 1분 기다린 후 다시 클릭
```

#### 방법 2: 사용량 확인 📊

1. **Google AI Studio 접속**
   ```
   https://aistudio.google.com/
   ```

2. **API Keys 페이지 이동**
   ```
   좌측 메뉴 → Get API key
   ```

3. **Usage 확인**
   - 현재 사용량 확인
   - 일일/분당 제한 확인

#### 방법 3: API 키 재생성 🔑

기존 키가 다른 프로젝트에서 과도하게 사용되었다면:

1. **Google AI Studio에서 새 API 키 생성**
2. **`.env.local` 업데이트**
   ```bash
   GOOGLE_GENERATIVE_AI_API_KEY=새로운_API_키
   ```
3. **개발 서버 재시작**
   ```bash
   npm run dev
   ```

#### 방법 4: 유료 플랜 고려 💳

지속적으로 할당량을 초과한다면:

1. **Google Cloud Console 접속**
   ```
   https://console.cloud.google.com/
   ```

2. **Vertex AI API 활성화**
   - 더 높은 할당량
   - 종량제 요금

3. **결제 정보 등록**
   - 무료 크레딧 $300 제공 (신규 사용자)

---

## 🔑 API 키 오류

### 오류 메시지
```
AI API 인증에 실패했습니다. API 키를 확인해주세요.
```

또는:
```
AI 서비스 설정이 올바르지 않습니다.
```

### 원인

1. API 키가 설정되지 않음
2. API 키가 잘못됨
3. API 키 권한 문제

### 해결 방법

#### 1. 환경 변수 확인

`.env.local` 파일을 열어 확인:

```bash
# ✅ 올바른 형식
GOOGLE_GENERATIVE_AI_API_KEY=AIzaSyAbc123...

# ❌ 잘못된 형식
GOOGLE_GENERATIVE_AI_API_KEY=
GOOGLE_GENERATIVE_AI_API_KEY="AIzaSy..."  # 따옴표 제거
# GOOGLE_GENERATIVE_AI_API_KEY=AIzaSy...  # 주석 처리됨
```

#### 2. API 키 재발급

1. **Google AI Studio 접속**
   ```
   https://aistudio.google.com/
   ```

2. **기존 키 확인**
   - Get API key → 기존 키 목록 확인
   - 만료되었거나 삭제된 키는 새로 생성

3. **새 키 생성**
   ```
   Create API key → Create API key in new project
   ```

4. **복사 및 적용**
   ```bash
   # .env.local
   GOOGLE_GENERATIVE_AI_API_KEY=새로운_키
   ```

5. **서버 재시작**
   ```bash
   npm run dev
   ```

#### 3. API 활성화 확인

Google Cloud Console에서 확인:

```
https://console.cloud.google.com/apis/library/generativelanguage.googleapis.com
```

"Generative Language API"가 활성화되어 있어야 합니다.

---

## 🌐 네트워크 오류

### 오류 메시지
```
네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.
```

### 원인

1. 인터넷 연결 끊김
2. 방화벽/프록시 차단
3. Google API 서버 장애

### 해결 방법

#### 1. 인터넷 연결 확인

```bash
# Windows
ping google.com

# macOS/Linux
ping -c 4 google.com
```

#### 2. 방화벽 확인

**Windows Defender 방화벽:**
```
설정 → 개인 정보 보호 및 보안 → Windows 보안 → 방화벽
→ Node.js 허용 확인
```

**프록시 설정:**
```bash
# 프록시 사용 시 환경 변수 설정
HTTP_PROXY=http://proxy.example.com:8080
HTTPS_PROXY=http://proxy.example.com:8080
```

#### 3. Google API 상태 확인

```
https://status.cloud.google.com/
```

장애 발생 시 복구될 때까지 대기

---

## 🤖 모델 오류

### 오류 메시지
```
AI 모델을 찾을 수 없습니다. 관리자에게 문의하세요.
```

### 원인

사용 중인 AI 모델이 더 이상 지원되지 않거나 이름이 변경됨

### 해결 방법

#### 1. 지원되는 모델 확인

현재 사용 가능한 모델:

| 모델 | 설명 | 권장 |
|------|------|------|
| `gemini-2.5-flash` | Gemini 2.5 최신 버전 | ✅ **현재 사용 중** |
| `gemini-2.0-flash` | Gemini 2.0 안정 버전 | ✅ 권장 |
| `gemini-1.5-flash-latest` | Gemini 1.5 최신 버전 | ✅ 권장 |
| `gemini-1.5-flash` | Gemini 1.5 안정 버전 | ✅ 권장 |
| `gemini-1.5-pro-latest` | 더 강력하지만 느림 | 고급 사용 |
| `gemini-2.0-flash-exp` | 실험용 (할당량 제한) | ❌ 비권장 |

#### 2. 모델 변경

`app/api/ai/generate-todo/route.ts` 파일 수정:

```typescript
// ❌ 실험용 모델 (할당량 제한)
model: google('gemini-2.0-flash-exp', { apiKey })

// ✅ 최신 모델 (현재 사용 중)
model: google('gemini-2.5-flash', { apiKey })

// ✅ 대체 모델 (필요시)
model: google('gemini-2.0-flash', { apiKey })
model: google('gemini-1.5-flash-latest', { apiKey })
```

#### 3. 서버 재시작

```bash
npm run dev
```

---

## 💡 일반적인 문제

### 1. "입력이 너무 깁니다"

**원인:** 1,000자 초과

**해결:**
```
입력을 더 짧게 요약해서 입력하세요.

❌ 나쁜 예:
"내일 오전 9시에 출근해서 먼저 이메일을 확인하고, 
오전 10시부터 팀 회의가 있는데... (500자 이상)"

✅ 좋은 예:
"내일 오전 10시 팀 회의 준비"
```

### 2. "AI가 날짜를 잘못 해석"

**원인:** 모호한 표현

**해결:**
```
더 명확하게 입력하세요.

❌ 모호한 표현:
- "나중에"
- "언젠가"
- "빨리"

✅ 명확한 표현:
- "내일 오후 3시"
- "이번 주 금요일"
- "다음 주 월요일 오전 9시"
```

### 3. "카테고리가 잘못 분류됨"

**원인:** 맥락 부족

**해결:**
```
카테고리를 명시하세요.

❌ 모호한 입력:
"공부하기"

✅ 명확한 입력:
"업무 관련 자격증 공부하기"
→ 카테고리: 업무, 학습
```

### 4. "생성 속도가 느림"

**원인:** API 응답 지연

**해결:**
- 일반적으로 2-3초 소요
- 5초 이상 걸리면 네트워크 확인
- 또는 직접 입력 모드 사용

### 5. "개발 서버에서만 작동하고 프로덕션에서 안 됨"

**원인:** 환경 변수 미설정

**해결:**
```bash
# Vercel/Netlify 등 배포 플랫폼에서
# Environment Variables 설정

GOOGLE_GENERATIVE_AI_API_KEY=your_api_key
```

---

## 🔍 디버깅 팁

### 1. 콘솔 로그 확인

브라우저 개발자 도구 (F12) → Console 탭:

```javascript
// API 호출 로그
AI 생성 오류: Error [AI_RetryError]: ...

// 자세한 오류 정보 확인
```

### 2. 네트워크 탭 확인

개발자 도구 → Network 탭:

```
POST /api/ai/generate-todo
Status: 500 / 429 / 401

Response 확인:
- 500: 서버 오류
- 429: 할당량 초과
- 401: 인증 실패
```

### 3. 서버 로그 확인

터미널에서:

```bash
npm run dev

# 오류 로그 출력
AI 할 일 생성 오류: ...
```

---

## 📞 추가 지원

### Google AI 문서
- [Gemini API 개요](https://ai.google.dev/gemini-api/docs)
- [할당량 및 제한](https://ai.google.dev/gemini-api/docs/rate-limits)
- [오류 코드](https://ai.google.dev/gemini-api/docs/error-codes)

### 프로젝트 문서
- [AI_FEATURE_GUIDE.md](./AI_FEATURE_GUIDE.md) - AI 기능 가이드
- [SETUP.md](../SETUP.md) - 환경 설정 가이드
- [README.md](../README.md) - 프로젝트 개요

---

## 🎯 요약

| 오류 | 해결 시간 | 해결 방법 |
|------|----------|----------|
| 할당량 초과 | 1-60분 | 대기 후 재시도 |
| API 키 오류 | 5분 | 키 재발급 및 재시작 |
| 네트워크 오류 | 즉시 | 연결 확인 |
| 모델 오류 | 5분 | 코드 수정 및 재시작 |
| 입력 길이 초과 | 즉시 | 더 짧게 입력 |

---

**업데이트**: 2026-01-11  
**버전**: 1.0.0
