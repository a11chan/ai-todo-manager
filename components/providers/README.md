# Providers

애플리케이션 전역 상태 관리를 위한 Provider 컴포넌트 모음입니다.

## 📦 AuthProvider

Supabase 인증 상태를 실시간으로 관리하는 Provider입니다.

### 기능

- ✅ 로그인/로그아웃 상태 실시간 추적
- ✅ 인증 상태 변화 감지 및 자동 리다이렉트
- ✅ 모든 하위 컴포넌트에서 사용자 정보 접근
- ✅ 세션 자동 갱신

### 사용 방법

#### 1. Layout에 Provider 추가

```typescript
// app/layout.tsx
import { AuthProvider } from '@/components/providers/AuthProvider';

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
```

#### 2. 컴포넌트에서 인증 상태 사용

```typescript
'use client';

import { useAuth } from '@/components/providers/AuthProvider';

export const MyComponent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>로딩 중...</div>;
  }

  if (!user) {
    return <div>로그인이 필요합니다.</div>;
  }

  return (
    <div>
      <p>환영합니다, {user.email}님!</p>
      <p>이름: {user.user_metadata?.name}</p>
    </div>
  );
};
```

### useAuth 훅

`useAuth` 훅을 사용하여 현재 인증 상태에 접근할 수 있습니다.

```typescript
const { user, loading } = useAuth();
```

**반환 값:**

| 속성 | 타입 | 설명 |
|------|------|------|
| `user` | `User \| null` | 현재 로그인한 사용자 정보 |
| `loading` | `boolean` | 사용자 정보 로딩 상태 |

**User 객체 구조:**

```typescript
{
  id: string;
  email: string;
  user_metadata: {
    name?: string;
    avatar_url?: string;
  };
  // ... 기타 속성
}
```

### 인증 상태 변화 이벤트

AuthProvider는 다음 이벤트를 자동으로 처리합니다:

| 이벤트 | 동작 |
|--------|------|
| `SIGNED_IN` | 사용자 정보 업데이트, 페이지 새로고침 |
| `SIGNED_OUT` | 사용자 정보 제거, 로그인 페이지로 리다이렉트 |
| `TOKEN_REFRESHED` | 세션 토큰 자동 갱신 |
| `USER_UPDATED` | 사용자 정보 업데이트 |

### 실제 사용 예시

#### 조건부 렌더링

```typescript
'use client';

import { useAuth } from '@/components/providers/AuthProvider';

export const UserGreeting = () => {
  const { user, loading } = useAuth();

  if (loading) return <div>로딩 중...</div>;
  
  return user ? (
    <div>안녕하세요, {user.user_metadata?.name}님!</div>
  ) : (
    <div>게스트님</div>
  );
};
```

#### 사용자 정보 표시

```typescript
'use client';

import { useAuth } from '@/components/providers/AuthProvider';

export const UserProfile = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div>
      <h2>내 프로필</h2>
      <p>이름: {user.user_metadata?.name}</p>
      <p>이메일: {user.email}</p>
      <p>가입일: {new Date(user.created_at).toLocaleDateString()}</p>
    </div>
  );
};
```

#### 보호된 컴포넌트

```typescript
'use client';

import { useAuth } from '@/components/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export const ProtectedComponent = () => {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) return <div>로딩 중...</div>;
  if (!user) return null;

  return <div>보호된 콘텐츠</div>;
};
```

### 디버깅

콘솔에서 인증 상태 변화를 확인할 수 있습니다:

```javascript
// 브라우저 콘솔
// "Auth state changed: SIGNED_IN" 
// "Auth state changed: SIGNED_OUT"
```

### 주의사항

1. **Client Component에서만 사용**
   - `useAuth` 훅은 클라이언트 컴포넌트에서만 사용 가능
   - `'use client'` 디렉티브 필요

2. **Provider 내부에서만 사용**
   - `useAuth`는 `AuthProvider` 하위 컴포넌트에서만 사용 가능
   - Layout에 Provider를 추가했는지 확인

3. **서버 컴포넌트**
   - 서버 컴포넌트에서는 `createClient()`를 직접 사용
   - `useAuth` 훅 사용 불가

### 에러 처리

```typescript
import { useAuth } from '@/components/providers/AuthProvider';

// ❌ Provider 외부에서 사용 시 에러
// Error: useAuth must be used within an AuthProvider

// ✅ 올바른 사용
export const MyApp = () => (
  <AuthProvider>
    <MyComponent /> {/* useAuth 사용 가능 */}
  </AuthProvider>
);
```

## 📚 관련 문서

- [Middleware](../../middleware.ts)
- [Supabase Auth](../../lib/supabase/README.md)
- [Header 컴포넌트](../layout/Header.tsx)

---

**업데이트**: 2026-01-04  
**버전**: 1.0.0

