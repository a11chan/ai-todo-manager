# 로그인 문제 해결 가이드

"Invalid login credentials" 오류가 발생하는 경우 해결 방법입니다.

## ❗ "Invalid login credentials" 오류

### 증상

```
Error: Invalid login credentials
```

로그인 페이지에서 이메일과 비밀번호를 입력했지만 "이메일 또는 비밀번호가 올바르지 않습니다" 메시지가 표시됩니다.

---

## 🔍 원인 및 해결 방법

### 1. 회원가입을 하지 않은 경우

**원인:** 아직 계정을 만들지 않았습니다.

**해결:**

1. 로그인 페이지 하단의 **"계정이 없으신가요? 회원가입"** 링크 클릭
2. 회원가입 페이지에서 이름, 이메일, 비밀번호 입력
3. 회원가입 완료 후 로그인

---

### 2. 이메일 확인을 하지 않은 경우

**원인:** Supabase에서 이메일 확인이 활성화되어 있는데 이메일을 확인하지 않았습니다.

**확인 방법:**

1. 회원가입 시 입력한 이메일 계정의 받은 편지함 확인
2. Supabase에서 보낸 확인 이메일 찾기
3. 이메일의 "Confirm Email" 또는 "이메일 확인" 버튼 클릭
4. 확인 완료 후 로그인 시도

**개발 중 이메일 확인 비활성화:**

테스트를 위해 이메일 확인을 비활성화할 수 있습니다:

1. [Supabase Dashboard](https://app.supabase.com/) 접속
2. 프로젝트 선택
3. `Authentication` → `Settings` 메뉴
4. `Enable email confirmations` 체크 해제
5. `Save` 클릭

**주의:** 프로덕션 환경에서는 반드시 활성화해야 합니다!

---

### 3. 비밀번호를 잘못 입력한 경우

**원인:** 입력한 비밀번호가 회원가입 시 설정한 비밀번호와 다릅니다.

**체크리스트:**

- [ ] 대소문자를 정확히 입력했는지 확인
- [ ] Caps Lock이 켜져있지 않은지 확인
- [ ] 특수문자를 정확히 입력했는지 확인
- [ ] 공백이 들어가지 않았는지 확인

**비밀번호를 잊어버린 경우:**

1. 로그인 페이지에서 "비밀번호를 잊으셨나요?" 링크 클릭 (향후 구현 예정)
2. 또는 새로운 이메일로 회원가입

---

### 4. 잘못된 이메일 형식

**원인:** 이메일 형식이 올바르지 않습니다.

**올바른 형식:**
- ✅ `user@example.com`
- ✅ `test.user@company.co.kr`
- ✅ `my_email123@domain.com`

**잘못된 형식:**
- ❌ `user@` (도메인 없음)
- ❌ `@example.com` (사용자명 없음)
- ❌ `user example@com` (공백 포함)
- ❌ `user@example` (최상위 도메인 없음)

---

### 5. Supabase 환경 변수 문제

**원인:** `.env.local` 파일의 Supabase 설정이 잘못되었습니다.

**확인 방법:**

```bash
# .env.local 파일 확인
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

**해결:**

1. `.env.local` 파일 열기
2. Supabase Dashboard에서 올바른 URL과 키 복사:
   - Dashboard → Project Settings → API
   - `Project URL` 복사 → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` 키 복사 → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. 개발 서버 재시작:
   ```bash
   # Ctrl+C로 중단 후
   npm run dev
   ```

---

### 6. 데이터베이스에 사용자가 없는 경우

**원인:** Supabase 데이터베이스에 사용자 정보가 없습니다.

**확인 방법:**

Supabase Dashboard에서 확인:

1. `Authentication` → `Users` 메뉴
2. 사용자 목록에 본인 이메일이 있는지 확인

**사용자가 없다면:**

1. 회원가입 진행
2. 또는 SQL Editor에서 직접 사용자 생성 (개발용):

```sql
-- 개발용 테스트 계정 생성 (비추천, 회원가입 사용 권장)
-- Supabase Auth는 자동으로 비밀번호를 해시하므로
-- 일반적으로 직접 삽입하지 않습니다.
```

**권장:** 앱의 회원가입 페이지를 통해 정상적으로 가입하세요.

---

### 7. RLS 정책 문제

**원인:** Row Level Security 정책이 잘못 설정되었습니다.

**확인 방법:**

Supabase SQL Editor에서 실행:

```sql
-- auth.users 테이블 확인 (Supabase가 자동 관리)
SELECT id, email, email_confirmed_at, created_at
FROM auth.users
ORDER BY created_at DESC
LIMIT 10;
```

**결과 예시:**

```
id                                   | email              | email_confirmed_at  | created_at
-------------------------------------|--------------------|--------------------|-------------------
12345678-1234-1234-1234-123456789012 | user@example.com   | 2026-01-04 10:00:00 | 2026-01-04 09:55:00
```

- `email_confirmed_at`이 NULL이면 → 이메일 확인 필요
- 사용자가 없으면 → 회원가입 필요

---

## 🧪 테스트 계정 만들기

개발 및 테스트를 위한 계정을 만들어 보세요.

### 방법 1: 앱에서 회원가입 (권장)

1. 브라우저에서 `http://localhost:3000/signup` 접속
2. 다음 정보 입력:
   - 이름: `테스트 사용자`
   - 이메일: `test@example.com` (또는 본인 이메일)
   - 비밀번호: `test1234` (최소 6자)
   - 비밀번호 확인: `test1234`
3. "회원가입" 버튼 클릭
4. 이메일 확인이 필요하면:
   - 받은 편지함 확인
   - 또는 Supabase에서 이메일 확인 비활성화
5. 로그인 페이지에서 로그인 시도

### 방법 2: Supabase Dashboard에서 직접 추가

1. [Supabase Dashboard](https://app.supabase.com/) 접속
2. `Authentication` → `Users` 메뉴
3. `Add user` 버튼 클릭
4. 이메일과 비밀번호 입력
5. `Create user` 버튼 클릭
6. 앱에서 해당 이메일/비밀번호로 로그인

---

## 🔍 디버깅

### 브라우저 콘솔 확인

1. 브라우저에서 `F12` 키 눌러 개발자 도구 열기
2. `Console` 탭 클릭
3. 로그인 시도 시 나오는 에러 메시지 확인

**개발 환경에서는 상세 에러 로그가 출력됩니다:**

```javascript
로그인 에러 상세: {
  message: "Invalid login credentials",
  code: "invalid_credentials",
  status: 400,
  fullError: {...}
}
```

### Network 탭 확인

1. 개발자 도구에서 `Network` 탭 클릭
2. 로그인 시도
3. `token` 또는 `auth` 관련 요청 클릭
4. `Response` 탭에서 Supabase 응답 확인

---

## ✅ 해결 순서 요약

1. **회원가입 여부 확인**
   - 계정이 없다면 회원가입 진행

2. **이메일 확인**
   - 확인 이메일 받았는지 체크
   - 개발 중이라면 이메일 확인 비활성화

3. **로그인 정보 재확인**
   - 이메일 형식 확인
   - 비밀번호 정확히 입력 (대소문자, 특수문자)

4. **환경 변수 확인**
   - `.env.local` 파일의 Supabase URL과 키 확인
   - 개발 서버 재시작

5. **Supabase Dashboard 확인**
   - Users 탭에서 사용자 존재 여부 확인
   - 이메일 확인 상태 체크

6. **테스트 계정 생성**
   - 새로운 이메일로 회원가입 테스트

---

## 🆘 추가 도움

위 방법으로 해결되지 않는다면:

1. **브라우저 쿠키 삭제**
   ```
   F12 → Application → Cookies → localhost:3000 → 모두 삭제
   ```

2. **캐시 삭제 및 서버 재시작**
   ```bash
   rm -rf .next
   npm run dev
   ```

3. **다른 브라우저에서 시도**
   - 시크릿 모드 또는 다른 브라우저 사용

4. **Supabase 프로젝트 재설정**
   - 새 프로젝트 생성
   - `schema.sql` 다시 실행
   - 환경 변수 업데이트

---

## 📚 관련 문서

- [Supabase 설정 가이드](./SETUP_SUPABASE.md)
- [인증 시스템 가이드](./AUTH_GUIDE.md)
- [문제 해결 가이드](./TROUBLESHOOTING.md)
- [Supabase 공식 문서](https://supabase.com/docs/guides/auth)

---

**업데이트**: 2026-01-04  
**버전**: 1.0.0

