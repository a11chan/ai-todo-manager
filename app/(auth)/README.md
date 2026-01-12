# 인증 페이지

AI 기반 할 일 관리 서비스의 사용자 인증 페이지들입니다.

## 📄 페이지 목록

### 1. 로그인 (`/login`)
- 이메일/비밀번호 로그인
- 회원가입 페이지 링크
- 비밀번호 찾기 링크
- 폼 유효성 검사
- 로딩 상태 UI
- 오류 메시지 표시

### 2. 회원가입 (`/signup`)
- 이메일/비밀번호 회원가입
- 비밀번호 확인
- 약관 동의 체크박스
- 폼 유효성 검사
- 로딩 상태 UI
- 오류 메시지 표시

## 🎨 디자인 특징

### 레이아웃
- **그라데이션 배경**: Primary와 Accent 컬러 조합
- **중앙 정렬**: 모든 화면 크기에서 카드가 중앙에 위치
- **반응형**: 모바일/데스크탑 최적화

### 시각적 요소
- **서비스 로고**: 상단에 체크 아이콘과 서비스명 표시
- **그림자 효과**: 카드에 은은한 그림자
- **스마트 블루**: Primary 컬러 적용

### 사용자 경험
- ✅ 실시간 폼 유효성 검사
- ✅ 명확한 오류 메시지
- ✅ 로딩 중 버튼 비활성화
- ✅ 키보드 접근성 (Tab 네비게이션)
- ✅ 자동 포커스 (이메일 입력)

## 🔒 유효성 검사 규칙

### 이메일
- 필수 입력
- 이메일 형식 검증 (정규표현식)

### 비밀번호 (로그인)
- 필수 입력
- 최소 6자 이상

### 비밀번호 (회원가입)
- 필수 입력
- 최소 6자 이상
- 영문과 숫자 포함 필수
- 비밀번호 확인 일치 검증

### 약관 동의 (회원가입)
- 필수 체크

## 🚀 사용 방법

### 로그인 페이지

```tsx
// app/login/page.tsx
import LoginPage from '@/app/login/page';

// 직접 접근: /login
```

**기능:**
1. 이메일/비밀번호 입력
2. 유효성 검사
3. Supabase Auth 로그인 (TODO)
4. 성공 시 메인 페이지로 리다이렉트

### 회원가입 페이지

```tsx
// app/signup/page.tsx
import SignupPage from '@/app/signup/page';

// 직접 접근: /signup
```

**기능:**
1. 이메일/비밀번호/비밀번호 확인 입력
2. 약관 동의 체크
3. 유효성 검사
4. Supabase Auth 회원가입 (TODO)
5. 성공 시 로그인 페이지로 리다이렉트

## 🔧 Supabase 연동 가이드

현재는 임시 구현이며, 실제 Supabase Auth 연동이 필요합니다.

### 1. Supabase 클라이언트 설정

```typescript
// lib/supabase/client.ts
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export const supabase = createClientComponentClient();
```

### 2. 로그인 구현

```typescript
// app/login/page.tsx
import { supabase } from '@/lib/supabase/client';

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  try {
    setIsLoading(true);
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) throw error;
    
    router.push('/');
  } catch (err) {
    setError(err.message);
  } finally {
    setIsLoading(false);
  }
};
```

### 3. 회원가입 구현

```typescript
// app/signup/page.tsx
import { supabase } from '@/lib/supabase/client';

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  try {
    setIsLoading(true);
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/login?verified=true`,
      },
    });
    
    if (error) throw error;
    
    // 이메일 인증 안내 메시지 표시
    router.push('/login?signup=success');
  } catch (err) {
    setError(err.message);
  } finally {
    setIsLoading(false);
  }
};
```

## 📱 화면 구성

### 로그인 페이지
```
┌─────────────────────────────┐
│      [로고 아이콘]            │
│   AI 할 일 관리              │
│   서비스 설명                │
│                             │
│  ┌─────────────────────┐   │
│  │  로그인              │   │
│  │  ─────────────────   │   │
│  │  이메일             │   │
│  │  [입력란]           │   │
│  │                     │   │
│  │  비밀번호           │   │
│  │  [입력란]           │   │
│  │                     │   │
│  │  비밀번호 찾기 >     │   │
│  │                     │   │
│  │  [로그인 버튼]       │   │
│  │                     │   │
│  │  회원가입 링크       │   │
│  └─────────────────────┘   │
│                             │
│  약관 동의 텍스트            │
└─────────────────────────────┘
```

### 회원가입 페이지
```
┌─────────────────────────────┐
│      [로고 아이콘]            │
│   AI 할 일 관리              │
│   서비스 설명                │
│                             │
│  ┌─────────────────────┐   │
│  │  회원가입            │   │
│  │  ─────────────────   │   │
│  │  이메일             │   │
│  │  [입력란]           │   │
│  │                     │   │
│  │  비밀번호           │   │
│  │  [입력란]           │   │
│  │                     │   │
│  │  비밀번호 확인       │   │
│  │  [입력란]           │   │
│  │                     │   │
│  │  ☑ 약관 동의        │   │
│  │                     │   │
│  │  [회원가입 버튼]     │   │
│  │                     │   │
│  │  로그인 링크         │   │
│  └─────────────────────┘   │
└─────────────────────────────┘
```

## 🎯 향후 개선 사항

- [ ] Supabase Auth 실제 연동
- [ ] 소셜 로그인 (Google, GitHub 등)
- [ ] 비밀번호 찾기 페이지 구현
- [ ] 이메일 인증 페이지
- [ ] 2단계 인증 (2FA)
- [ ] 세션 관리 및 자동 로그아웃
- [ ] Remember me 기능
- [ ] reCAPTCHA 추가

## 🔗 관련 링크

- [PRD 문서](../../docs/PRD.md)
- [프로젝트 규칙](../../.cursor/rules/project-rules.mdc)
- [Supabase Auth 문서](https://supabase.com/docs/guides/auth)

