# 🚀 빠른 시작 가이드

Supabase 데이터베이스를 5분 안에 설정하세요!

## 📝 체크리스트

- [ ] Supabase 프로젝트 생성
- [ ] 환경 변수 설정
- [ ] 스키마 실행
- [ ] 테스트

## 1️⃣ Supabase 프로젝트 설정

### 1단계: 프로젝트 생성 (이미 완료한 경우 건너뛰기)

1. https://supabase.com 접속
2. "New Project" 클릭
3. 프로젝트 정보 입력:
   - **Name**: ai-todo-manager
   - **Database Password**: 안전한 비밀번호 설정 (저장 필수!)
   - **Region**: Northeast Asia (Seoul)
4. "Create new project" 클릭
5. 프로젝트 생성 완료까지 2-3분 대기

### 2단계: API 키 복사

1. 프로젝트 대시보드 → **Settings** → **API**
2. 다음 정보 복사:
   - **Project URL**: `https://your-project.supabase.co`
   - **anon/public key**: `eyJ...` (긴 문자열)

### 3단계: 환경 변수 설정

`.env.local` 파일에 추가:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://sqrywcfplkssrryiqhnr.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=당신의_anon_key_여기에
```

## 2️⃣ 데이터베이스 스키마 실행

### 방법 A: Dashboard 사용 (추천, 3분)

1. **SQL Editor 열기**
   ```
   Supabase Dashboard → SQL Editor → New Query
   ```

2. **SQL 파일 열기**
   ```
   프로젝트에서 supabase/schema.sql 파일 열기
   ```

3. **내용 복사 & 붙여넣기**
   ```
   전체 선택 (Ctrl/Cmd + A) → 복사 → SQL Editor에 붙여넣기
   ```

4. **실행**
   ```
   Run 버튼 클릭 또는 Ctrl/Cmd + Enter
   ```

5. **성공 메시지 확인**
   ```
   하단에 "Success" 또는 완료 메시지 표시
   ```

### 방법 B: CLI 사용 (고급)

```bash
# CLI 설치
npm install -g supabase

# 프로젝트 연결
supabase link --project-ref your-project-id

# 스키마 실행
supabase db execute -f supabase/schema.sql
```

## 3️⃣ 테이블 생성 확인

### Dashboard에서 확인

1. **Table Editor 열기**
   ```
   Supabase Dashboard → Table Editor
   ```

2. **테이블 확인**
   ```
   ✅ profiles 테이블 표시됨
   ✅ todos 테이블 표시됨
   ```

### SQL로 확인

```sql
-- SQL Editor에서 실행
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';
```

**예상 결과:**
```
profiles
todos
```

## 4️⃣ 회원가입 테스트

### Next.js 앱에서 테스트

```typescript
// app/test/page.tsx 또는 브라우저 콘솔에서
import { createClient } from '@/lib/supabase/client';

const supabase = createClient();

// 회원가입
const { data, error } = await supabase.auth.signUp({
  email: 'test@example.com',
  password: 'Test1234!',
  options: {
    data: {
      name: '홍길동',
    },
  },
});

console.log('회원가입 결과:', data);

// 프로필 확인
const { data: profile } = await supabase
  .from('profiles')
  .select('*')
  .single();

console.log('프로필:', profile);
```

### Dashboard에서 확인

```
Table Editor → profiles → 레코드 1개 생성됨
```

## 5️⃣ 할 일 CRUD 테스트

```typescript
// 할 일 추가
const { data: todo } = await supabase
  .from('todos')
  .insert([
    {
      title: '첫 할 일',
      description: '테스트 할 일입니다',
      priority: 'high',
      category: ['업무'],
    },
  ])
  .select()
  .single();

console.log('생성된 할 일:', todo);

// 할 일 조회
const { data: todos } = await supabase
  .from('todos')
  .select('*');

console.log('할 일 목록:', todos);
```

## ✅ 완료!

모든 단계가 성공하면 다음이 준비된 것입니다:

- ✅ Supabase 데이터베이스 설정 완료
- ✅ profiles 테이블 생성 및 RLS 활성화
- ✅ todos 테이블 생성 및 RLS 활성화
- ✅ 자동 프로필 생성 트리거 작동
- ✅ 회원가입 및 할 일 생성 테스트 완료

## 🐛 문제 발생 시

### "Invalid API key" 오류

```bash
# .env.local 확인
NEXT_PUBLIC_SUPABASE_URL=올바른_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=올바른_키

# 개발 서버 재시작
npm run dev
```

### "permission denied" 오류

```sql
-- SQL Editor에서 실행
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
```

### 테이블이 생성되지 않음

1. SQL Editor에서 오류 메시지 확인
2. 기존 테이블 삭제 후 재실행:

```sql
DROP TABLE IF EXISTS public.todos CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;
DROP TYPE IF EXISTS todo_priority CASCADE;
```

3. `schema.sql` 다시 실행

## 📚 다음 단계

1. **앱에서 Supabase 연동**
   - [lib/supabase/README.md](../lib/supabase/README.md) 참고

2. **인증 구현**
   - 로그인 페이지: `app/login/page.tsx`
   - 회원가입 페이지: `app/signup/page.tsx`

3. **할 일 CRUD 구현**
   - 메인 페이지: `app/page.tsx`

4. **실시간 동기화 (선택)**
   - Supabase Realtime 설정

## 🆘 도움이 필요하신가요?

- [상세 가이드](./README.md)
- [Supabase 문서](https://supabase.com/docs)
- [프로젝트 이슈](https://github.com/your-repo/issues)

---

**소요 시간:** 약 5분  
**난이도:** 초급

