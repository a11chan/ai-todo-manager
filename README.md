# AI 할 일 관리 서비스

AI가 도와주는 스마트한 일정 관리 서비스입니다.

## 🎯 주요 기능

- 🤖 **AI 할 일 생성**: 자연어 입력으로 할 일 자동 생성 (Gemini 2.5 Flash)
  - 전처리: 공백 정리, 입력 검증 (2-500자)
  - 후처리: 과거 날짜 자동 조정, 필수 필드 기본값 설정
- 📊 **AI 분석 & 인사이트**: 7가지 관점의 심층 분석 🧠 **UPGRADED!**
  - 완료율 분석 (우선순위별, 이전 기간 대비)
  - 시간 관리 분석 (마감일 준수율, 연기 패턴)
  - 생산성 패턴 도출 (생산적인 시간대, 미루는 작업 유형)
  - 실행 가능한 추천 ("다음 30분" 같은 구체적 제안)
  - 긍정적 피드백 (칭찬, 격려, 동기부여)
  - 기간별 차별화 (오늘 vs 이번 주 맞춤 분석)
- ✅ **할 일 관리 (CRUD)**: 생성, 조회, 수정, 삭제
- 🔍 **검색 & 필터**: 제목/설명 검색, 상태/우선순위 필터
- 📊 **정렬**: 생성일, 마감일, 우선순위, 제목 기준 정렬
- 👤 **사용자 인증**: 회원가입, 로그인, 로그아웃
- 🔒 **데이터 보안**: Row Level Security (RLS)로 본인 데이터만 접근
- 🛡️ **입력 검증**: 강력한 전처리/검증/후처리 시스템
- 🎨 **반응형 UI**: 모바일, 태블릿, 데스크톱 지원
- 🌗 **다크 모드**: 라이트/다크 테마 지원
- 🚀 **실시간 업데이트**: 데이터 변경 즉시 반영
- 🌍 **타임존 처리**: UTC와 로컬 시간 정확한 변환
- 🔍 **SEO 최적화**: Open Graph, Twitter Card, 검색 엔진 메타데이터

## 🛠️ 기술 스택

### Frontend
- **Next.js 15** (App Router)
- **React 18**
- **TypeScript** (strict mode)
- **Tailwind CSS**
- **Shadcn/ui**

### Backend & Database
- **Supabase** (PostgreSQL)
- **Supabase Auth** (인증)
- **Row Level Security** (RLS)

### AI & Tools
- **AI SDK** (Google Gemini 2.5 Flash)
- **Zod** (스키마 검증 & 입력 검증)
- **date-fns** (날짜 처리)
- **ESLint** (코드 품질)
- **Sonner** (Toast 알림)

## 📦 설치 및 실행

### 1. 저장소 클론

```bash
git clone <repository-url>
cd ai-todo-manager
```

### 2. 의존성 설치

```bash
npm install
```

### 3. 환경 변수 설정

`.env.local` 파일을 생성하고 다음 내용을 추가하세요:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Google AI (Gemini)
GOOGLE_GENERATIVE_AI_API_KEY=your_google_ai_api_key
```

**설정 가이드:** 
- [SETUP.md](./SETUP.md) - 전체 설정 가이드
- [docs/AI_FEATURE_GUIDE.md](./docs/AI_FEATURE_GUIDE.md) - AI 기능 가이드

### 4. Supabase 데이터베이스 설정

#### 새 프로젝트 (권장)

1. [Supabase Dashboard](https://app.supabase.com/)에서 프로젝트 생성
2. SQL Editor에서 `supabase/schema.sql` 실행
3. SQL Editor에서 `supabase/indexes.sql` 실행 (선택사항, 성능 최적화)

#### 기존 데이터베이스 (마이그레이션 필요)

이미 데이터베이스를 생성했고 `updated_at` 컬럼 오류가 발생하면:

1. SQL Editor에서 `supabase/migration_add_updated_at.sql` 실행
2. 또는 [마이그레이션 가이드](./docs/DATABASE_MIGRATION.md) 참고

**상세 가이드:** 
- [docs/SETUP_SUPABASE.md](./docs/SETUP_SUPABASE.md) - 새 프로젝트
- [docs/DATABASE_MIGRATION.md](./docs/DATABASE_MIGRATION.md) - 기존 프로젝트

### 5. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 열어 확인하세요.

## 📂 프로젝트 구조

```
ai-todo-manager/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # 인증 그룹
│   │   ├── login/               # 로그인 페이지
│   │   └── signup/              # 회원가입 페이지
│   ├── layout.tsx               # 루트 레이아웃
│   ├── page.tsx                 # 메인 페이지 (할 일 목록)
│   └── globals.css              # 전역 스타일
├── components/                   # React 컴포넌트
│   ├── layout/                  # 레이아웃 컴포넌트
│   │   ├── Header.tsx           # 헤더
│   │   └── Toolbar.tsx          # 툴바 (검색, 필터)
│   ├── providers/               # Context Providers
│   │   └── AuthProvider.tsx     # 인증 상태 관리
│   ├── todo/                    # 할 일 관련 컴포넌트
│   │   ├── TodoCard.tsx         # 할 일 카드
│   │   ├── TodoList.tsx         # 할 일 목록
│   │   └── TodoForm.tsx         # 할 일 폼
│   └── ui/                      # Shadcn/ui 컴포넌트
├── lib/                         # 유틸리티 & API
│   ├── api/                     # API 함수
│   │   └── todos.ts             # 할 일 CRUD API
│   ├── auth/                    # 인증 유틸리티
│   │   └── logout.ts            # 로그아웃
│   └── supabase/                # Supabase 클라이언트
│       ├── client.ts            # 클라이언트 컴포넌트용
│       ├── server.ts            # 서버 컴포넌트용
│       └── middleware.ts        # Middleware용
├── types/                       # TypeScript 타입 정의
│   └── todo.ts                  # 할 일 타입
├── supabase/                    # Supabase 스키마
│   ├── schema.sql               # 테이블, RLS, 트리거
│   └── indexes.sql              # 인덱스 (성능 최적화)
├── docs/                        # 문서
│   ├── PRD.md                   # 제품 요구사항 정의
│   ├── AUTH_GUIDE.md            # 인증 시스템 가이드
│   ├── SETUP_SUPABASE.md        # Supabase 설정 가이드
│   └── TROUBLESHOOTING.md       # 문제 해결 가이드
├── .cursor/                     # Cursor AI 설정
│   └── rules/
│       └── project-rules.mdc    # 프로젝트 개발 규칙
├── middleware.ts                # Next.js Middleware (라우트 보호)
├── CHANGELOG.md                 # 변경 이력
└── README.md                    # 이 파일
```

## 🚀 주요 기능 사용법

### 회원가입 및 로그인

1. `/signup` 페이지에서 회원가입
2. 이름, 이메일, 비밀번호 입력
3. (선택사항) 이메일 확인
4. `/login` 페이지에서 로그인

### 할 일 추가

1. 메인 페이지에서 "새 할 일 추가" 버튼 클릭
2. 제목, 설명, 마감일, 우선순위, 카테고리 입력
3. "저장" 버튼 클릭

### 할 일 수정

1. 할 일 카드에서 "수정" 버튼 클릭
2. 내용 수정 후 "저장" 버튼 클릭

### 할 일 삭제

1. 할 일 카드에서 "삭제" 버튼 클릭
2. 확인 다이얼로그에서 "확인" 클릭

### 검색 및 필터

1. 상단 툴바에서 검색어 입력
2. 상태, 우선순위, 카테고리 필터 선택
3. 정렬 기준 선택 (생성일, 마감일, 우선순위, 제목)

## 📚 문서

### 시작하기
- [제품 요구사항 정의 (PRD)](./docs/PRD.md)
- [Supabase 설정 가이드](./docs/SETUP_SUPABASE.md) - 새 프로젝트
- [데이터베이스 마이그레이션](./docs/DATABASE_MIGRATION.md) ⚠️ `updated_at` 오류 시 필독

### AI 기능
- [AI 할 일 생성 가이드](./docs/AI_FEATURE_GUIDE.md) ⭐ **입력 검증 추가!**
- [AI 분석 & 인사이트 가이드](./docs/AI_ANALYSIS_GUIDE.md) 📊 **NEW!**
- [API 입력 검증 가이드](./docs/API_VALIDATION_GUIDE.md) 🛡️
- [AI 문제 해결](./docs/AI_TROUBLESHOOTING.md)

### 개발 가이드
- [인증 시스템 가이드](./docs/AUTH_GUIDE.md)
- [API 함수 가이드](./lib/api/README.md)
- [Supabase 클라이언트 가이드](./lib/supabase/README.md)
- [프로젝트 개발 규칙](./.cursor/rules/project-rules.mdc)

### 배포 & SEO
- [SEO 및 메타데이터 설정 가이드](./docs/SEO_SETUP.md) 🔍 **NEW!**
- [Public 폴더 이미지 가이드](./public/README.md) 🖼️ **NEW!**

### 문제 해결
- [데이터베이스 마이그레이션](./docs/DATABASE_MIGRATION.md) - `updated_at` 컬럼 오류
- [로그인 문제 해결](./docs/LOGIN_TROUBLESHOOTING.md) - 로그인 오류
- [문제 해결 가이드](./docs/TROUBLESHOOTING.md) - 일반 문제
- [변경 이력](./CHANGELOG.md)

## 🧪 개발

### 코드 스타일

프로젝트는 다음 코딩 규칙을 따릅니다:

- **TypeScript strict mode** 사용
- **함수형 컴포넌트** 및 **화살표 함수** 사용
- **PascalCase** 컴포넌트 파일명
- **한국어 주석** 및 **JSDoc**
- **ESLint** 규칙 준수

**상세 규칙:** [.cursor/rules/project-rules.mdc](./.cursor/rules/project-rules.mdc)

### Lint 실행

```bash
npm run lint
```

### 빌드

```bash
npm run build
```

### 프로덕션 실행

```bash
npm run start
```

## 🐛 문제 해결

일반적인 문제와 해결 방법은 [문제 해결 가이드](./docs/TROUBLESHOOTING.md)를 참고하세요.

### 자주 발생하는 문제

#### "Could not find the 'updated_at' column" (할 일 수정 실패)

**원인:** todos 테이블에 updated_at 컬럼이 없습니다.

**해결:**
1. SQL Editor에서 `supabase/migration_add_updated_at.sql` 실행
2. 또는 기존 테이블 삭제 후 `schema.sql` 재실행

**상세:** [docs/DATABASE_MIGRATION.md](./docs/DATABASE_MIGRATION.md)

#### "Invalid login credentials" (로그인 실패)

**원인:** 회원가입을 하지 않았거나 이메일 확인이 필요합니다.

**해결:**
1. 먼저 회원가입을 진행하세요 (`/signup`)
2. 이메일 확인이 필요하면 받은 편지함 확인
3. 개발 중에는 Supabase에서 이메일 확인 비활성화 가능

**상세:** [docs/LOGIN_TROUBLESHOOTING.md](./docs/LOGIN_TROUBLESHOOTING.md)

#### ERR_TOO_MANY_REDIRECTS

**원인:** Middleware 설정 오류

**해결:** 브라우저 쿠키 삭제 후 개발 서버 재시작

**상세:** [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md#err_too_many_redirects-무한-리다이렉트)

#### "Your project's URL and API key are required"

**원인:** 환경 변수 미설정

**해결:** `.env.local` 파일 확인 후 개발 서버 재시작

**상세:** [docs/TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md#your-projects-url-and-api-key-are-required)

## 🔐 보안

- **Row Level Security (RLS)**: 모든 테이블에 RLS 활성화
- **인증 미들웨어**: 보호된 라우트 자동 접근 제어
- **환경 변수**: 민감한 정보는 환경 변수로 관리
- **HTTPS**: 프로덕션 환경에서 HTTPS 사용 (Vercel 자동 지원)

## 📈 성능

- **인덱스**: 주요 쿼리에 인덱스 적용
- **Server Components**: 가능한 경우 서버 컴포넌트 사용
- **Image Optimization**: Next.js Image 컴포넌트 사용
- **Code Splitting**: 자동 코드 분할

## 🚧 향후 계획

- [ ] AI 할 일 생성 기능
- [ ] AI 요약 및 분석 기능
- [ ] 할 일 공유 기능
- [ ] 모바일 앱 (React Native)
- [ ] 알림 기능
- [ ] 캘린더 뷰
- [ ] 통계 대시보드

## 📄 라이선스

MIT License

## 🤝 기여

기여는 언제나 환영합니다!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📞 문의

프로젝트 관련 문의사항이 있으시면 이슈를 생성해주세요.

---

**Built with ❤️ using Next.js, Supabase, and TypeScript**
