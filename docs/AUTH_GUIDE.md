# 인증 상태 관리 가이드

AI 할 일 관리 서비스의 Supabase 인증 시스템 구현 가이드입니다.

## 📑 목차

- [개요](#개요)
- [구성 요소](#구성-요소)
- [동작 흐름](#동작-흐름)
- [구현 상세](#구현-상세)
- [사용 예시](#사용-예시)
- [문제 해결](#문제-해결)

## 개요

### 주요 기능

✅ **자동 리다이렉트**
- 비로그인 사용자의 보호된 페이지 접근 시 로그인 페이지로 자동 이동
- 로그인 사용자의 로그인/회원가입 페이지 접근 시 메인 페이지로 자동 이동

✅ **실시간 상태 반영**
- 로그인/로그아웃 시 즉시 UI 업데이트
- 다른 탭에서의 인증 상태 변화 자동 감지

✅ **세션 관리**
- Supabase Auth를 통한 자동 세션 갱신
- 세션 만료 시 자동 로그아웃

✅ **사용자 정보 표시**
- 헤더에 로그인 사용자 정보 표시
- 이름, 이메일, 프로필 이미지 지원

## 구성 요소

### 1. Middleware (`middleware.ts`)

Next.js Middleware로 라우트 보호 및 세션 갱신을 담당합니다.

**주요 역할:**
- 보호된 경로 접근 제어
- 인증 상태에 따른 리다이렉트
- 세션 자동 갱신

**보호된 경로:**
- `/` - 메인 페이지
- `/todos` - 할 일 목록
- `/profile` - 프로필
- `/settings` - 설정

**공개 경로:**
- `/login` - 로그인
- `/signup` - 회원가입
- `/forgot-password` - 비밀번호 찾기
- `/terms` - 이용약관
- `/privacy` - 개인정보처리방침

### 2. AuthProvider (`components/providers/AuthProvider.tsx`)

React Context를 이용한 전역 인증 상태 관리입니다.

**주요 역할:**
- 인증 상태 실시간 구독
- 로그인/로그아웃 이벤트 처리
- 하위 컴포넌트에 사용자 정보 제공

**제공 API:**
```typescript
const { user, loading } = useAuth();
```

### 3. 인증 유틸리티 (`lib/auth/logout.ts`)

로그아웃 처리를 위한 유틸리티 함수입니다.

**주요 함수:**
- `handleLogout()`: Supabase 로그아웃 처리
- `logoutAndRedirect()`: 로그아웃 후 리다이렉트

### 4. Supabase 클라이언트

서버/클라이언트 환경에 맞는 Supabase 클라이언트를 제공합니다.

- `lib/supabase/server.ts`: 서버 컴포넌트용
- `lib/supabase/client.ts`: 클라이언트 컴포넌트용
- `lib/supabase/middleware.ts`: Middleware용

## 동작 흐름

### 로그인 흐름

```
사용자 입력
  ↓
로그인 페이지 (app/login/page.tsx)
  ↓
Supabase signInWithPassword()
  ↓
AuthProvider 상태 업데이트
  ↓
Middleware 확인
  ↓
메인 페이지로 리다이렉트 (또는 redirectTo)
```

### 회원가입 흐름

```
사용자 입력
  ↓
회원가입 페이지 (app/signup/page.tsx)
  ↓
Supabase signUp() (user_metadata에 이름 저장)
  ↓
이메일 확인 필요 여부 확인
  ↓
[확인 필요] 이메일 확인 안내 화면
[확인 불필요] 자동 로그인 → 메인 페이지
```

### 로그아웃 흐름

```
사용자 클릭
  ↓
handleLogout() 호출
  ↓
Supabase signOut()
  ↓
AuthProvider onAuthStateChange 이벤트
  ↓
로그인 페이지로 리다이렉트
  ↓
UI 상태 초기화
```

### 보호된 페이지 접근 흐름

```
페이지 요청
  ↓
Middleware 실행
  ↓
세션 확인
  ↓
[세션 없음] 로그인 페이지로 리다이렉트 (redirectTo 파라미터 포함)
[세션 있음] 페이지 렌더링
```

## 구현 상세

### Middleware 설정

```typescript
// middleware.ts
export async function middleware(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request);
  const pathname = request.nextUrl.pathname;

  // 1. 공개 경로 먼저 체크 (early return으로 무한 리다이렉트 방지)
  const publicPaths = ['/login', '/signup', '/forgot-password', '/terms', '/privacy'];
  const isPublicPath = publicPaths.some((path) => pathname.startsWith(path));

  if (isPublicPath) {
    // 로그인한 사용자가 로그인/회원가입 페이지 접근 시만 리다이렉트
    if ((pathname === '/login' || pathname === '/signup') && user) {
      const redirectTo = request.nextUrl.searchParams.get('redirectTo') || '/';
      return NextResponse.redirect(new URL(redirectTo, request.url));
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

### AuthProvider 구현

```typescript
// components/providers/AuthProvider.tsx
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    // 초기 사용자 정보 가져오기
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      setLoading(false);
    };

    getUser();

    // 인증 상태 변화 구독
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUser(session.user);
        } else {
          setUser(null);
        }

        // 로그인/로그아웃 시 페이지 새로고침
        if (event === 'SIGNED_IN') {
          router.refresh();
        } else if (event === 'SIGNED_OUT') {
          router.push('/login');
          router.refresh();
        }
      }
    );

    return () => subscription.unsubscribe();
  }, [router, supabase.auth]);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### 로그인 페이지 구현

```typescript
// app/login/page.tsx
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsLoading(true);
  setError('');

  try {
    const supabase = createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    if (data.session) {
      // redirectTo 파라미터 확인
      const redirectTo = searchParams.get('redirectTo') || '/';
      router.push(redirectTo);
      router.refresh();
    }
  } catch (err) {
    setError(getErrorMessage(err));
  } finally {
    setIsLoading(false);
  }
};
```

### Header 컴포넌트 구현

```typescript
// components/layout/Header.tsx
export const Header = () => {
  const { user, loading } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const userName = user?.user_metadata?.name || 
                   user?.email?.split('@')[0] || 
                   '사용자';
  const userEmail = user?.email || 'user@example.com';

  const handleLogoutClick = async () => {
    setIsLoggingOut(true);
    const result = await handleLogout();
    
    if (!result.success) {
      alert(result.error);
      setIsLoggingOut(false);
    }
  };

  return (
    <header>
      {loading ? (
        <Skeleton className="h-10 w-10 rounded-full" />
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger>
            <Avatar>
              <AvatarFallback>{userName[0]}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>
              <p>{userName}</p>
              <p>{userEmail}</p>
            </DropdownMenuLabel>
            <DropdownMenuItem onClick={handleLogoutClick}>
              로그아웃
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </header>
  );
};
```

## 사용 예시

### 1. 로그인 여부 확인

```typescript
'use client';

import { useAuth } from '@/components/providers/AuthProvider';

export const MyComponent = () => {
  const { user, loading } = useAuth();

  if (loading) return <div>로딩 중...</div>;
  if (!user) return <div>로그인이 필요합니다.</div>;

  return <div>환영합니다, {user.user_metadata?.name}님!</div>;
};
```

### 2. 조건부 렌더링

```typescript
'use client';

import { useAuth } from '@/components/providers/AuthProvider';

export const ConditionalComponent = () => {
  const { user } = useAuth();

  return (
    <div>
      {user ? (
        <button onClick={handleLogout}>로그아웃</button>
      ) : (
        <Link href="/login">로그인</Link>
      )}
    </div>
  );
};
```

### 3. 서버 컴포넌트에서 사용자 정보 가져오기

```typescript
import { createClient } from '@/lib/supabase/server';

export default async function ServerComponent() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  return <div>환영합니다, {user.email}님!</div>;
}
```

### 4. redirectTo 파라미터 활용

```typescript
// 로그인 후 특정 페이지로 이동하고 싶을 때
<Link href="/login?redirectTo=/profile">
  로그인하여 프로필 보기
</Link>

// 회원가입 후 특정 페이지로 이동하고 싶을 때
<Link href="/signup?redirectTo=/settings">
  가입하고 설정하기
</Link>
```

## 문제 해결

### 1. 로그인 후 페이지가 새로고침되지 않음

**원인:** `router.refresh()`가 호출되지 않음

**해결:**
```typescript
// 로그인 성공 후
router.push('/');
router.refresh(); // 서버 컴포넌트 새로고침
```

### 2. 다른 탭에서 로그아웃했는데 현재 탭에 반영되지 않음

**원인:** AuthProvider의 `onAuthStateChange` 구독이 제대로 작동하지 않음

**해결:**
- AuthProvider가 layout.tsx에 올바르게 추가되었는지 확인
- 브라우저 콘솔에서 "Auth state changed" 로그 확인

### 3. Middleware에서 무한 리다이렉트 발생

**원인:** 리다이렉트 경로도 Middleware에 의해 처리됨

**해결:**
```typescript
// middleware.ts의 config.matcher 확인
export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
```

### 4. 로그인 상태인데 보호된 페이지에 접근 불가

**원인:** 세션 쿠키가 제대로 전달되지 않음

**해결:**
- 브라우저 쿠키 확인 (sb-*-auth-token)
- `.env.local`에 환경 변수가 올바르게 설정되었는지 확인
- 개발 서버 재시작

### 5. 회원가입 후 이메일 확인 화면이 표시되지 않음

**원인:** Supabase 프로젝트 설정에서 이메일 확인이 비활성화됨

**확인 방법:**
1. Supabase Dashboard → Authentication → Settings
2. "Enable email confirmations" 확인
3. Email Templates 설정 확인

## 환경 변수 설정

`.env.local` 파일에 다음 환경 변수를 추가하세요:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

또는:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

## 보안 고려사항

### 1. RLS (Row Level Security) 설정

모든 데이터베이스 테이블에 RLS를 활성화하세요:

```sql
-- profiles 테이블
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "사용자는 자신의 프로필만 조회 가능"
ON public.profiles FOR SELECT
USING (auth.uid() = id);

-- todos 테이블
ALTER TABLE public.todos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "사용자는 자신의 할 일만 조회 가능"
ON public.todos FOR SELECT
USING (auth.uid() = user_id);
```

### 2. 세션 관리

- 세션 토큰은 httpOnly 쿠키에 저장됨
- 자동 갱신 설정 (기본 1시간)
- 만료 시 자동 로그아웃

### 3. CSRF 보호

- Supabase는 자동으로 CSRF 토큰 관리
- 추가 보호가 필요한 경우 Next.js CSRF 미들웨어 사용

## 관련 문서

- [Supabase Auth Guide](../lib/supabase/README.md)
- [AuthProvider 사용법](../components/providers/README.md)
- [프로젝트 규칙](../.cursor/rules/project-rules.mdc)
- [PRD](./PRD.md)

---

**업데이트**: 2026-01-04  
**버전**: 1.0.0

