# Supabase 클라이언트 설정

Next.js 15 App Router와 Supabase를 연동하기 위한 클라이언트 설정 파일들입니다.

## 📦 파일 구조

```
lib/supabase/
├── server.ts       # 서버 컴포넌트용 클라이언트
├── client.ts       # 클라이언트 컴포넌트용 클라이언트
├── middleware.ts   # Middleware용 클라이언트
└── README.md       # 이 파일
```

## 🔧 환경 변수 설정

`.env.local` 파일에 다음 환경 변수를 추가하세요:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

> ⚠️ **중요**: 환경 변수명이 `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`로 되어 있다면,
> `NEXT_PUBLIC_SUPABASE_ANON_KEY`로 변경해주세요. (Supabase 표준 명명 규칙)

## 📖 사용 방법

### 1. 서버 컴포넌트 (Server Component)

```typescript
// app/todos/page.tsx
import { createClient } from '@/lib/supabase/server';

export default async function TodosPage() {
  const supabase = await createClient();
  
  const { data: todos, error } = await supabase
    .from('todos')
    .select('*');

  return <div>{/* 렌더링 */}</div>;
}
```

### 2. 클라이언트 컴포넌트 (Client Component)

```typescript
// components/TodoForm.tsx
'use client';

import { createClient } from '@/lib/supabase/client';
import { useState } from 'react';

export const TodoForm = () => {
  const supabase = createClient();
  
  const handleSubmit = async (data) => {
    const { error } = await supabase
      .from('todos')
      .insert([data]);
  };

  return <form onSubmit={handleSubmit}>{/* 폼 */}</form>;
};
```

### 3. Server Actions

```typescript
// app/actions.ts
'use server';

import { createClient } from '@/lib/supabase/server';

export async function createTodo(formData: FormData) {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('todos')
    .insert([
      {
        title: formData.get('title'),
      },
    ]);

  return { data, error };
}
```

### 4. Route Handlers (API Routes)

```typescript
// app/api/todos/route.ts
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('todos')
    .select('*');

  return NextResponse.json({ data, error });
}
```

### 5. Middleware (선택사항)

인증이 필요한 페이지를 보호하려면 `middleware.ts` 파일을 생성하세요:

```typescript
// middleware.ts (프로젝트 루트)
import { updateSession } from '@/lib/supabase/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request);

  // 인증이 필요한 페이지
  const protectedPaths = ['/', '/todos'];
  const isProtectedPath = protectedPaths.some((path) =>
    request.nextUrl.pathname.startsWith(path)
  );

  // 로그인하지 않은 사용자는 로그인 페이지로 리다이렉트
  if (isProtectedPath && !user) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // 로그인한 사용자가 로그인/회원가입 페이지 접근 시 홈으로 리다이렉트
  const authPaths = ['/login', '/signup'];
  if (authPaths.includes(request.nextUrl.pathname) && user) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
```

## 🔐 인증 예시

### 회원가입

```typescript
'use client';

import { createClient } from '@/lib/supabase/client';

const handleSignUp = async (email: string, password: string, name: string) => {
  const supabase = createClient();
  
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name, // user_metadata에 저장
      },
    },
  });

  if (error) {
    console.error('회원가입 오류:', error.message);
    return;
  }

  console.log('회원가입 성공:', data);
};
```

### 로그인

```typescript
'use client';

import { createClient } from '@/lib/supabase/client';

const handleSignIn = async (email: string, password: string) => {
  const supabase = createClient();
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    console.error('로그인 오류:', error.message);
    return;
  }

  console.log('로그인 성공:', data);
};
```

### 로그아웃

```typescript
'use client';

import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

const handleSignOut = async () => {
  const supabase = createClient();
  const router = useRouter();
  
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error('로그아웃 오류:', error.message);
    return;
  }

  router.push('/login');
};
```

### 현재 사용자 정보 조회

```typescript
// 서버 컴포넌트
import { createClient } from '@/lib/supabase/server';

export default async function ProfilePage() {
  const supabase = await createClient();
  
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return <div>이름: {user?.user_metadata?.name}</div>;
}
```

```typescript
// 클라이언트 컴포넌트
'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

export const UserProfile = () => {
  const [user, setUser] = useState(null);
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
    };

    getUser();
  }, []);

  return <div>이름: {user?.user_metadata?.name}</div>;
};
```

## 🔄 실시간 구독 (Realtime)

```typescript
'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect } from 'react';

export const TodoList = () => {
  const supabase = createClient();

  useEffect(() => {
    // 실시간 구독 시작
    const channel = supabase
      .channel('todos')
      .on(
        'postgres_changes',
        {
          event: '*', // INSERT, UPDATE, DELETE
          schema: 'public',
          table: 'todos',
        },
        (payload) => {
          console.log('변경 감지:', payload);
          // 상태 업데이트 로직
        }
      )
      .subscribe();

    // 클린업
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return <div>{/* 렌더링 */}</div>;
};
```

## 📚 참고 자료

- [Supabase 공식 문서](https://supabase.com/docs)
- [Next.js + Supabase 가이드](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [@supabase/ssr 문서](https://supabase.com/docs/guides/auth/server-side/nextjs)

## ⚠️ 주의사항

1. **환경 변수명**: `NEXT_PUBLIC_SUPABASE_ANON_KEY` 사용 (표준)
2. **서버/클라이언트 구분**: 올바른 클라이언트를 사용하세요
3. **쿠키 설정**: 서버 컴포넌트에서는 쿠키 설정이 안 되므로 Server Actions 사용
4. **타입 안정성**: TypeScript 사용 시 Supabase CLI로 타입 생성 권장

```bash
# Supabase 타입 생성
npx supabase gen types typescript --project-id your-project-id > types/database.types.ts
```

