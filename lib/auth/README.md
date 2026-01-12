# 인증 유틸리티

Supabase 인증 관련 유틸리티 함수 모음입니다.

## 📦 파일 구조

```
lib/auth/
├── logout.ts     # 로그아웃 함수
└── README.md     # 이 파일
```

## 🔐 로그아웃

### 기본 로그아웃

```typescript
import { handleLogout } from '@/lib/auth/logout';

const handleClick = async () => {
  const result = await handleLogout();
  
  if (result.success) {
    console.log('로그아웃 성공');
    // 리다이렉트 로직
  } else {
    console.error('로그아웃 실패:', result.error);
  }
};
```

### 로그아웃 + 리다이렉트

```typescript
import { logoutAndRedirect } from '@/lib/auth/logout';
import { useRouter } from 'next/navigation';

const MyComponent = () => {
  const router = useRouter();

  const handleClick = async () => {
    await logoutAndRedirect(router);
    // 자동으로 /login으로 리다이렉트됨
  };

  return <button onClick={handleClick}>로그아웃</button>;
};
```

## 💡 사용 예시

### Header 컴포넌트에서 사용

```typescript
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { handleLogout } from '@/lib/auth/logout';

export const Header = () => {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogoutClick = async () => {
    try {
      setIsLoggingOut(true);
      const result = await handleLogout();

      if (result.success) {
        router.push('/login');
        router.refresh();
      } else {
        alert(result.error);
      }
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <button onClick={handleLogoutClick} disabled={isLoggingOut}>
      {isLoggingOut ? '로그아웃 중...' : '로그아웃'}
    </button>
  );
};
```

### 메뉴 아이템에서 사용

```typescript
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { logoutAndRedirect } from '@/lib/auth/logout';
import { useRouter } from 'next/navigation';

export const UserMenu = () => {
  const router = useRouter();

  return (
    <DropdownMenuItem onClick={() => logoutAndRedirect(router)}>
      로그아웃
    </DropdownMenuItem>
  );
};
```

## 🔄 동작 흐름

```
사용자가 로그아웃 버튼 클릭
  ↓
handleLogout() 호출
  ↓
supabase.auth.signOut() 실행
  ↓
세션 및 쿠키 삭제
  ↓
{ success: true } 반환
  ↓
/login으로 리다이렉트
  ↓
router.refresh() (서버 컴포넌트 갱신)
```

## ⚠️ 주의사항

1. **클라이언트 컴포넌트에서만 사용**
   - `'use client'` 디렉티브 필요
   - `useRouter` 훅 사용

2. **에러 처리**
   - 항상 `result.success` 확인
   - 실패 시 사용자에게 피드백 제공

3. **로딩 상태**
   - 로그아웃 중 버튼 비활성화
   - 중복 클릭 방지

## 🧪 테스트

### 로그아웃 테스트

```typescript
// 1. 로그인 상태 확인
const { data: { user } } = await supabase.auth.getUser();
console.log('로그인 사용자:', user);

// 2. 로그아웃 실행
const result = await handleLogout();
console.log('로그아웃 결과:', result);

// 3. 세션 확인 (null이어야 함)
const { data: { session } } = await supabase.auth.getSession();
console.log('세션:', session); // null
```

## 📚 관련 문서

- [Supabase Auth 문서](https://supabase.com/docs/guides/auth)
- [Next.js Router 문서](https://nextjs.org/docs/app/api-reference/functions/use-router)
- [로그인 페이지](../../app/login/page.tsx)
- [Header 컴포넌트](../../components/layout/Header.tsx)

