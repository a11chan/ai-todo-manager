# 문제 해결 가이드

AI 할 일 관리 서비스 개발 중 발생할 수 있는 문제와 해결 방법을 정리합니다.

## 📑 목차

- [인증 관련](#인증-관련)
- [Middleware 관련](#middleware-관련)
- [Supabase 관련](#supabase-관련)
- [Next.js 관련](#nextjs-관련)

---

## 인증 관련

### 1. ERR_TOO_MANY_REDIRECTS (무한 리다이렉트)

**증상:**
```
지금 이 페이지가 작동하지 않습니다.
localhost 너무 여러 번 리디렉션되었습니다.
ERR_TOO_MANY_REDIRECTS
```

**원인:**
- Middleware의 경로 체크 로직이 잘못되어 무한 리다이렉트 루프 발생
- 예: `/`가 보호된 경로인데, `/login`도 `/`로 시작하므로 보호된 경로로 인식
- 로그인 페이지 → 메인 페이지 → 로그인 페이지 → 무한 반복

**해결 방법:**

1. **Middleware 로직 수정** (권장)
   
   공개 경로를 먼저 체크하고 early return:

```typescript
// middleware.ts
export async function middleware(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request);
  const pathname = request.nextUrl.pathname;

  // 1. 공개 경로 먼저 체크
  const publicPaths = ['/login', '/signup', '/forgot-password'];
  const isPublicPath = publicPaths.some((path) => pathname.startsWith(path));

  if (isPublicPath) {
    // 로그인한 사용자가 로그인 페이지 접근 시만 리다이렉트
    if ((pathname === '/login' || pathname === '/signup') && user) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    return supabaseResponse; // 공개 경로는 통과
  }

  // 2. 나머지는 모두 보호된 경로
  if (!user) {
    const redirectUrl = new URL('/login', request.url);
    redirectUrl.searchParams.set('redirectTo', pathname);
    return NextResponse.redirect(redirectUrl);
  }

  return supabaseResponse;
}
```

2. **브라우저 쿠키 삭제**
   
   - Chrome: `개발자 도구` → `Application` → `Cookies` → 모두 삭제
   - 또는 시크릿 모드에서 테스트

3. **개발 서버 재시작**
   
```bash
# 터미널에서 Ctrl+C로 중단 후
npm run dev
```

---

### 2. 로그인 후에도 계속 로그인 페이지로 이동

**증상:**
- 로그인 성공 메시지는 나오지만 메인 페이지로 이동하지 않음
- 또는 메인 페이지로 갔다가 다시 로그인 페이지로 돌아옴

**원인:**
- 세션 쿠키가 제대로 설정되지 않음
- Middleware에서 세션을 인식하지 못함

**해결 방법:**

1. **환경 변수 확인**

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

2. **브라우저 쿠키 확인**
   
   - 개발자 도구 → Application → Cookies
   - `sb-{project-ref}-auth-token` 쿠키가 있는지 확인

3. **Supabase 클라이언트 재확인**

```typescript
// lib/supabase/middleware.ts
export const updateSession = async (request: NextRequest) => {
  // ... 
  
  // getUser() 호출이 반드시 필요!
  const { data: { user } } = await supabase.auth.getUser();
  
  return { supabaseResponse, user };
};
```

4. **로그인 후 router.refresh() 호출**

```typescript
// app/login/page.tsx
if (data.session) {
  router.push('/');
  router.refresh(); // 서버 컴포넌트 새로고침
}
```

---

### 3. 다른 탭에서 로그아웃했는데 현재 탭에 반영 안 됨

**증상:**
- 한 탭에서 로그아웃했는데 다른 탭은 여전히 로그인 상태

**원인:**
- AuthProvider의 `onAuthStateChange` 구독이 제대로 작동하지 않음

**해결 방법:**

1. **AuthProvider 구독 확인**

```typescript
// components/providers/AuthProvider.tsx
useEffect(() => {
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    async (event, session) => {
      console.log('Auth event:', event); // 디버깅용
      
      if (session?.user) {
        setUser(session.user);
      } else {
        setUser(null);
      }
      
      if (event === 'SIGNED_OUT') {
        router.push('/login');
        router.refresh();
      }
    }
  );

  return () => subscription.unsubscribe(); // 클린업 필수!
}, [router, supabase.auth]);
```

2. **Layout에 AuthProvider 추가 확인**

```typescript
// app/layout.tsx
export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        <AuthProvider>  {/* 반드시 필요 */}
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
```

---

### 4. Header에 사용자 정보가 표시되지 않음

**증상:**
- 로그인했는데 Header에 "사용자" 또는 기본값만 표시됨

**원인:**
- `useAuth()` 훅이 제대로 작동하지 않음
- user_metadata에 이름이 저장되지 않음

**해결 방법:**

1. **AuthProvider 확인**

```typescript
// 올바른 사용
const { user, loading } = useAuth();

// user.user_metadata에 name이 있는지 확인
console.log(user?.user_metadata?.name);
```

2. **회원가입 시 이름 저장 확인**

```typescript
// app/signup/page.tsx
const { data, error } = await supabase.auth.signUp({
  email,
  password,
  options: {
    data: {
      name: name.trim(), // user_metadata에 저장
    },
  },
});
```

3. **Supabase Dashboard에서 확인**
   
   - Authentication → Users → 사용자 클릭
   - Raw User Meta Data에 name이 있는지 확인

---

## Middleware 관련

### 1. Middleware가 실행되지 않음

**증상:**
- 비로그인 상태에서 보호된 페이지에 접근 가능

**원인:**
- `middleware.ts` 파일 위치가 잘못됨
- `config.matcher` 설정이 잘못됨

**해결 방법:**

1. **파일 위치 확인**
   
   ```
   프로젝트 루트/
   ├─ middleware.ts  ← 반드시 루트에 있어야 함
   ├─ app/
   ├─ components/
   └─ ...
   ```

2. **matcher 설정 확인**

```typescript
// middleware.ts
export const config = {
  matcher: [
    // API, static 파일 제외
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
```

3. **개발 서버 재시작**

---

### 2. API 라우트도 보호되어 문제 발생

**증상:**
- `/api/*` 엔드포인트도 인증이 필요해짐

**원인:**
- Middleware가 API 라우트에도 적용됨

**해결 방법:**

API 라우트를 공개 경로에 추가:

```typescript
// middleware.ts
const publicPaths = [
  '/login',
  '/signup',
  '/api',  // 모든 API 라우트 허용
];
```

또는 특정 API만 보호:

```typescript
const pathname = request.nextUrl.pathname;

// API 라우트는 별도 처리
if (pathname.startsWith('/api')) {
  // API별 인증 로직
  if (pathname.startsWith('/api/public')) {
    return supabaseResponse;
  }
  // ...
}
```

---

## Supabase 관련

### 1. "Your project's URL and API key are required"

**증상:**
```
@supabase/ssr: Your project's URL and API key are required to create a Supabase client!
```

**원인:**
- 환경 변수가 설정되지 않음
- 환경 변수 이름이 잘못됨

**해결 방법:**

1. **`.env.local` 파일 생성**

```bash
# 프로젝트 루트에 생성
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

2. **환경 변수 이름 확인**
   
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (표준)
   - 또는 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (대체)

3. **개발 서버 재시작** (필수!)

```bash
# Ctrl+C로 중단 후
npm run dev
```

4. **환경 변수 로드 확인**

```typescript
// 테스트용
console.log(process.env.NEXT_PUBLIC_SUPABASE_URL);
```

---

### 2. RLS 정책으로 인한 "permission denied"

**증상:**
```
new row violates row-level security policy
permission denied for table todos
```

**원인:**
- Row Level Security (RLS) 정책이 제대로 설정되지 않음
- 또는 인증되지 않은 사용자가 접근

**해결 방법:**

1. **RLS 정책 확인**

```sql
-- Supabase SQL Editor에서 실행
SELECT * FROM pg_policies WHERE tablename = 'todos';
```

2. **기본 정책 생성**

```sql
-- 읽기 정책
CREATE POLICY "사용자는 자신의 할 일만 조회 가능"
ON public.todos FOR SELECT
USING (auth.uid() = user_id);

-- 쓰기 정책
CREATE POLICY "사용자는 자신의 할 일만 추가 가능"
ON public.todos FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- 수정 정책
CREATE POLICY "사용자는 자신의 할 일만 수정 가능"
ON public.todos FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- 삭제 정책
CREATE POLICY "사용자는 자신의 할 일만 삭제 가능"
ON public.todos FOR DELETE
USING (auth.uid() = user_id);
```

3. **schema.sql 실행**

```bash
# supabase/schema.sql 파일을 Supabase SQL Editor에 복사하여 실행
```

---

### 3. 이메일 확인이 필요한데 이메일이 오지 않음

**증상:**
- 회원가입 후 "이메일을 확인해주세요" 메시지가 나왔지만 이메일이 오지 않음

**원인:**
- Supabase 프로젝트 설정 문제
- 개발 환경에서는 이메일 발송이 제한됨

**해결 방법:**

1. **Supabase Dashboard 확인**
   
   - Authentication → Email Templates
   - "Confirm signup" 템플릿 활성화 확인

2. **개발 중에는 이메일 확인 비활성화** (권장)
   
   - Authentication → Settings
   - "Enable email confirmations" 체크 해제

3. **이메일 확인 링크 직접 확인**
   
   - Supabase Dashboard → Authentication → Users
   - 사용자 클릭 → "Send magic link" 또는 직접 확인

---

## Next.js 관련

### 1. "use client" 없이 useAuth 사용

**증상:**
```
Error: useAuth must be used within an AuthProvider
또는
Error: You're importing a component that needs useState. 
It only works in a Client Component but none of its parents are marked with "use client"
```

**원인:**
- 서버 컴포넌트에서 `useAuth()` 훅 사용

**해결 방법:**

파일 맨 위에 `'use client'` 추가:

```typescript
'use client';  // 필수!

import { useAuth } from '@/components/providers/AuthProvider';

export default function MyComponent() {
  const { user } = useAuth();
  // ...
}
```

---

### 2. router.refresh()가 작동하지 않음

**증상:**
- 로그인 후 페이지 데이터가 업데이트되지 않음

**원인:**
- 클라이언트 컴포넌트에서는 `router.refresh()`가 제한적으로 작동

**해결 방법:**

1. **서버 컴포넌트 사용**
   
   가능하면 서버 컴포넌트에서 데이터 fetch:

```typescript
// app/page.tsx (서버 컴포넌트)
import { createClient } from '@/lib/supabase/server';

export default async function HomePage() {
  const supabase = await createClient();
  const { data: todos } = await supabase.from('todos').select('*');
  
  return <TodoList todos={todos} />;
}
```

2. **revalidatePath 사용**

```typescript
// Server Action에서
import { revalidatePath } from 'next/cache';

export async function createTodo() {
  // ... todo 생성
  revalidatePath('/');
}
```

---

### 3. Turbopack 오류

**증상:**
```
Error: Failed to compile
Turbopack error: ...
```

**원인:**
- Turbopack (Next.js 15의 번들러)의 버그 또는 호환성 문제

**해결 방법:**

1. **Webpack으로 전환**

```json
// package.json
{
  "scripts": {
    "dev": "next dev",  // --turbo 제거
    "build": "next build"
  }
}
```

2. **캐시 삭제**

```bash
rm -rf .next
npm run dev
```

---

## 일반적인 디버깅 팁

### 1. 콘솔 로그 활용

```typescript
// Middleware에서
console.log('[Middleware]', {
  pathname: request.nextUrl.pathname,
  hasUser: !!user,
  isPublicPath,
});

// AuthProvider에서
console.log('[Auth]', event, {
  hasUser: !!session?.user,
  userEmail: session?.user?.email,
});
```

### 2. 브라우저 개발자 도구

- **Network 탭**: API 호출 확인
- **Application 탭**: 쿠키, 로컬 스토리지 확인
- **Console 탭**: 오류 메시지 확인

### 3. Supabase Dashboard

- **Authentication → Users**: 사용자 목록 및 메타데이터
- **Table Editor**: 데이터 직접 확인
- **Logs**: 실시간 로그 확인

### 4. 정리 후 재시작

```bash
# 캐시 삭제
rm -rf .next
rm -rf node_modules/.cache

# 개발 서버 재시작
npm run dev
```

---

## 추가 도움이 필요하다면

- [Supabase 공식 문서](https://supabase.com/docs)
- [Next.js 공식 문서](https://nextjs.org/docs)
- [프로젝트 인증 가이드](./AUTH_GUIDE.md)
- [Supabase 설정 가이드](../lib/supabase/README.md)

---

**업데이트**: 2026-01-04  
**버전**: 1.0.0

