# 🚀 프로젝트 설정 가이드

AI 할 일 관리 서비스를 로컬에서 실행하기 위한 설정 가이드입니다.

## 📋 필수 조건

- Node.js 18.x 이상
- npm 또는 yarn
- Supabase 계정

## 1️⃣ 프로젝트 클론

```bash
git clone <repository-url>
cd ai-todo-manager
```

## 2️⃣ 패키지 설치

```bash
npm install
# 또는
yarn install
```

## 3️⃣ 환경 변수 설정

### 3-1. `.env.local` 파일 생성

프로젝트 루트에 `.env.local` 파일을 생성하세요:

```bash
touch .env.local
```

### 3-2. 환경 변수 추가

`.env.local` 파일에 다음 내용을 추가하세요:

```bash
# Supabase 설정
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Google AI (Gemini) 설정
GOOGLE_GENERATIVE_AI_API_KEY=your_google_ai_api_key
```

### 3-3. Supabase API 키 확인

1. **Supabase Dashboard 접속**
   - https://supabase.com/dashboard

2. **프로젝트 선택**

3. **Settings → API**

4. **다음 정보 복사**:
   - **Project URL**: `https://xxx.supabase.co`
   - **anon/public key**: `eyJ...` (긴 문자열)

5. **`.env.local`에 붙여넣기**

```bash
NEXT_PUBLIC_SUPABASE_URL=https://sqrywcfplkssrryiqhnr.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3-4. Google AI (Gemini) API 키 발급

1. **Google AI Studio 접속**
   - https://aistudio.google.com/

2. **API 키 생성**
   - 좌측 메뉴에서 "Get API key" 클릭
   - "Create API key" 버튼 클릭
   - 프로젝트 선택 (또는 새 프로젝트 생성)

3. **API 키 복사**
   - 생성된 API 키를 복사 (예: `AIzaSy...`)

4. **`.env.local`에 추가**

```bash
GOOGLE_GENERATIVE_AI_API_KEY=AIzaSy...your-api-key...
```

> 💡 **참고**: 
> - Gemini API는 무료 할당량을 제공합니다 (월 60회 요청)
> - 자세한 내용은 [Google AI Studio](https://ai.google.dev/pricing)를 참고하세요.

## ⚠️ 환경 변수 이름 주의사항

### 표준 이름 (권장)
```bash
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key
```

### 대체 이름 (지원됨)
```bash
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_key
```

> 💡 **두 가지 이름을 모두 지원하지만, `NEXT_PUBLIC_SUPABASE_ANON_KEY`를 사용하는 것을 권장합니다.**

## 4️⃣ Supabase 데이터베이스 설정

### 4-1. SQL Editor 열기

```
Supabase Dashboard → SQL Editor → New Query
```

### 4-2. 스키마 실행

```
supabase/schema.sql 파일의 내용을 복사
→ SQL Editor에 붙여넣기
→ Run 버튼 클릭 (Ctrl/Cmd + Enter)
```

자세한 내용은 [supabase/QUICKSTART.md](./supabase/QUICKSTART.md)를 참고하세요.

## 5️⃣ 개발 서버 실행

```bash
npm run dev
# 또는
yarn dev
```

브라우저에서 http://localhost:3000 접속

## ✅ 설정 확인

### 1. 환경 변수 확인

브라우저 콘솔에서 확인:

```javascript
console.log(process.env.NEXT_PUBLIC_SUPABASE_URL); // URL이 출력되어야 함
```

### 2. Supabase 연결 확인

회원가입 페이지 접속:
```
http://localhost:3000/signup
```

테스트 계정으로 회원가입 시도

### 3. 데이터베이스 확인

```
Supabase Dashboard → Table Editor
→ profiles 및 todos 테이블 확인
```

## 🐛 문제 해결

### 에러: "Your project's URL and API key are required"

**원인**: 환경 변수가 설정되지 않았거나 이름이 잘못됨

**해결 방법**:

1. `.env.local` 파일이 프로젝트 루트에 있는지 확인
2. 파일 내용 확인:
   ```bash
   cat .env.local
   ```
3. 환경 변수 이름 확인:
   - ✅ `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - ✅ `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (대체)
   - ❌ `SUPABASE_ANON_KEY` (NEXT_PUBLIC_ 접두사 없음)
4. 개발 서버 재시작:
   ```bash
   # Ctrl+C로 서버 종료 후
   npm run dev
   ```

### 에러: "Invalid API key"

**원인**: API 키가 올바르지 않음

**해결 방법**:

1. Supabase Dashboard에서 API 키 다시 확인
2. `.env.local`에 정확히 복사 (공백 없이)
3. 따옴표 없이 입력:
   ```bash
   # ✅ 올바름
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   
   # ❌ 잘못됨
   NEXT_PUBLIC_SUPABASE_ANON_KEY="eyJ..."
   ```

### 에러: "relation does not exist"

**원인**: 데이터베이스 테이블이 생성되지 않음

**해결 방법**:

1. `supabase/schema.sql` 실행 확인
2. Supabase Dashboard → Table Editor에서 테이블 확인
3. 필요시 스키마 재실행

### 개발 서버가 환경 변수를 인식하지 못함

**해결 방법**:

1. `.env.local` 파일 위치 확인 (프로젝트 루트에 있어야 함)
2. 파일명 확인 (`.env.local`, not `.env`)
3. 개발 서버 완전히 종료 후 재시작
4. 캐시 삭제:
   ```bash
   rm -rf .next
   npm run dev
   ```

## 📁 파일 구조 확인

```
프로젝트루트/
├── .env.local              # 환경 변수 (생성 필요)
├── .env.example            # 환경 변수 예시
├── app/
│   ├── login/
│   ├── signup/
│   └── page.tsx
├── lib/
│   └── supabase/
│       ├── client.ts       # 클라이언트 컴포넌트용
│       ├── server.ts       # 서버 컴포넌트용
│       └── middleware.ts   # Middleware용
├── supabase/
│   ├── schema.sql          # 데이터베이스 스키마
│   ├── README.md
│   └── QUICKSTART.md
└── package.json
```

## 🔐 보안 주의사항

1. **`.env.local` 파일을 절대 Git에 커밋하지 마세요**
   - `.gitignore`에 이미 추가되어 있음

2. **API 키를 공개하지 마세요**
   - 코드에 직접 하드코딩 금지
   - 스크린샷 공유 시 주의

3. **프로덕션 배포 시**
   - Vercel/Netlify 등의 플랫폼에서 환경 변수 설정
   - Dashboard → Settings → Environment Variables

## 📚 다음 단계

설정이 완료되었다면:

1. ✅ 회원가입 테스트
2. ✅ 로그인 테스트
3. ✅ 할 일 추가/수정/삭제 테스트
4. 🔄 AI 기능 구현 (준비 중)
5. 🔄 실시간 동기화 설정 (선택)

## 🆘 추가 도움이 필요하신가요?

- [Supabase 클라이언트 가이드](./lib/supabase/README.md)
- [데이터베이스 설정 가이드](./supabase/README.md)
- [빠른 시작 가이드](./supabase/QUICKSTART.md)
- [프로젝트 규칙](./.cursor/rules/project-rules.mdc)
- [PRD 문서](./docs/PRD.md)

---

**마지막 업데이트**: 2026-01-04  
**문의**: 프로젝트 이슈 페이지

