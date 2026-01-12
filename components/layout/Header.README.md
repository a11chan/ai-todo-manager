# Header 컴포넌트

애플리케이션의 상단 헤더로, 로고, 서비스명, 사용자 정보를 표시합니다.

## ✨ 주요 기능

- ✅ 로그인한 사용자 정보 자동 표시
- ✅ 사용자 아바타 (이니셜)
- ✅ 드롭다운 메뉴 (프로필, 설정, 로그아웃)
- ✅ 로그아웃 기능
- ✅ 로딩 상태 표시

## 🚀 사용 방법

### 기본 사용 (자동 사용자 정보 조회)

```typescript
import { Header } from '@/components/layout/Header';

export default function Page() {
  return <Header />;
}
```

**동작:**
- Header 컴포넌트가 자동으로 Supabase에서 현재 로그인한 사용자 정보를 가져옵니다.
- `user.user_metadata.name`에서 이름을 가져옵니다.
- `user.email`에서 이메일을 가져옵니다.

### Props로 사용자 정보 전달

```typescript
import { Header } from '@/components/layout/Header';

export default function Page() {
  return (
    <Header 
      userName="홍길동"
      userEmail="hong@example.com"
    />
  );
}
```

**동작:**
- Props로 전달된 값을 사용합니다.
- Supabase 조회를 하지 않습니다.

### 커스텀 로그아웃 핸들러

```typescript
import { Header } from '@/components/layout/Header';

export default function Page() {
  const handleCustomLogout = () => {
    console.log('커스텀 로그아웃 처리');
    // 커스텀 로직
  };

  return <Header onLogout={handleCustomLogout} />;
}
```

## 📊 Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `userName` | `string` | ❌ | `'사용자'` | 사용자 이름 (없으면 자동 조회) |
| `userEmail` | `string` | ❌ | `'user@example.com'` | 사용자 이메일 (없으면 자동 조회) |
| `onLogout` | `() => void` | ❌ | 기본 로그아웃 | 로그아웃 핸들러 |

## 🔄 사용자 정보 가져오기 흐름

```
컴포넌트 마운트
  ↓
Props 확인
  ↓
Props 있음? → Props 사용
  ↓
Props 없음? → Supabase 조회
  ↓
supabase.auth.getUser() 호출
  ↓
user.user_metadata.name 추출
user.email 추출
  ↓
State 업데이트
  ↓
UI 렌더링
```

## 💡 사용자 정보 우선순위

1. **Props로 전달된 값** (최우선)
2. **user_metadata.name** (Supabase)
3. **email 앞부분** (예: `test@example.com` → `test`)
4. **기본값 '사용자'** (fallback)

## 🎨 UI 요소

### 로고 영역
- CheckCircle2 아이콘
- "AI 할 일 관리" 제목
- "스마트한 일정 관리" 부제목

### 사용자 메뉴
- 아바타 (이니셜 표시)
- 드롭다운 메뉴:
  - 사용자 이름 및 이메일
  - 프로필 (준비 중)
  - 설정 (준비 중)
  - 로그아웃

### 로딩 상태
- Skeleton 컴포넌트로 아바타 위치 표시

## 🔧 커스터마이징

### 아바타 이미지 추가

현재는 이니셜만 표시하지만, 프로필 이미지를 추가하려면:

```typescript
<Avatar className="h-10 w-10">
  <AvatarImage 
    src={user.user_metadata?.avatar_url || ''} 
    alt={userName} 
  />
  <AvatarFallback className="bg-primary text-primary-foreground">
    {getUserInitials(userName)}
  </AvatarFallback>
</Avatar>
```

### 이니셜 추출 로직 변경

```typescript
const getUserInitials = (name: string): string => {
  // 한글 이름: 성+이름 첫 글자
  if (/[가-힣]/.test(name)) {
    return name.substring(0, 2);
  }
  // 영문 이름: 이름+성 첫 글자
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
};
```

## 🧪 테스트

### 로그인 상태 테스트

```typescript
// 1. 로그인한 상태에서 페이지 접속
// 2. Header에 사용자 이름과 이메일이 표시되는지 확인
// 3. 아바타를 클릭하여 드롭다운 메뉴 확인
```

### 로그아웃 테스트

```typescript
// 1. 아바타 클릭
// 2. "로그아웃" 메뉴 클릭
// 3. "로그아웃 중..." 표시 확인
// 4. /login으로 리다이렉트 확인
```

### 비로그인 상태 테스트

```typescript
// 1. 로그아웃 상태에서 메인 페이지 접속
// 2. 기본값 "사용자"가 표시됨
// 3. Middleware 설정 시 /login으로 리다이렉트
```

## 🔍 디버깅

### 사용자 정보가 표시되지 않음

**확인 사항:**
1. Supabase 환경 변수 설정 확인
2. 로그인 상태 확인:
   ```typescript
   const { data: { user } } = await supabase.auth.getUser();
   console.log('User:', user);
   ```
3. user_metadata 확인:
   ```typescript
   console.log('Metadata:', user?.user_metadata);
   ```

### 콘솔 로그 확인

```typescript
// 브라우저 콘솔에서
// "사용자 정보 조회 오류" 메시지 확인
// "사용자 정보 조회 중 오류" 메시지 확인
```

## 🎯 통합 예시

### 완전한 레이아웃 구성

```typescript
// app/layout.tsx
import { Header } from '@/components/layout/Header';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <Header />
        <main>{children}</main>
      </body>
    </html>
  );
}
```

### 페이지별 레이아웃

```typescript
// app/page.tsx
import { Header } from '@/components/layout/Header';

export default function HomePage() {
  return (
    <div>
      <Header />
      {/* 페이지 콘텐츠 */}
    </div>
  );
}
```

## 📚 관련 문서

- [로그아웃 유틸리티](../../lib/auth/README.md)
- [Supabase 클라이언트](../../lib/supabase/README.md)
- [Avatar 컴포넌트](../ui/avatar.tsx)
- [DropdownMenu 컴포넌트](../ui/dropdown-menu.tsx)

## 🔗 의존성

- `@/lib/supabase/client` - Supabase 클라이언트
- `@/lib/auth/logout` - 로그아웃 함수
- `@/components/ui/avatar` - 아바타 컴포넌트
- `@/components/ui/dropdown-menu` - 드롭다운 메뉴
- `@/components/ui/skeleton` - 로딩 스켈레톤
- `lucide-react` - 아이콘

---

**업데이트**: 2026-01-04  
**버전**: 2.0.0 (자동 사용자 정보 조회 추가)

