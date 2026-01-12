# PRD (Product Requirements Document)
## AI 기반 할 일 관리 서비스

---

## 1. 개요

### 1.1 목적
본 문서는 AI 기반 할 일(To-do) 관리 웹 서비스의 요구사항을 정의한다.  
사용자는 기본적인 할 일 관리 기능과 더불어 AI를 활용한 자동 생성 및 요약 기능을 통해 생산성을 향상시킬 수 있다.

### 1.2 목표
- 개인 사용자를 위한 직관적인 할 일 관리
- 자연어 기반 AI 할 일 생성
- 일/주 단위 AI 요약 및 분석 제공
- Supabase 기반 인증 및 데이터 관리

---

## 2. 주요 기능 요구사항

### 2.1 사용자 인증 (Supabase Auth)
- 이메일/비밀번호 회원가입
- 이메일/비밀번호 로그인
- 로그아웃
- 인증 상태 유지 (세션 기반)

---

### 2.2 할 일 관리 (CRUD)

#### 2.2.1 할 일 생성(Create)
- 필수 입력: 제목
- 선택 입력: 설명, 마감일, 우선순위, 카테고리
- 기본값
  - completed: false
  - created_date: 생성 시점 자동 입력

#### 2.2.2 할 일 조회(Read)
- 로그인한 사용자 본인의 할 일만 조회 가능
- 페이지네이션 또는 무한 스크롤 고려

#### 2.2.3 할 일 수정(Update)
- 모든 필드 수정 가능
- 완료 여부 토글 가능

#### 2.2.4 할 일 삭제(Delete)
- 소프트 삭제 미적용 (Hard Delete)

---

### 2.3 검색 / 필터 / 정렬

#### 2.3.1 검색
- 대상 필드: title, description
- 부분 일치 검색

#### 2.3.2 필터
- 우선순위: high / medium / low
- 카테고리: 업무, 개인, 학습 등 (다중 가능)
- 진행 상태
  - 진행 중: completed = false && due_date >= now
  - 완료: completed = true
  - 지연: completed = false && due_date < now

#### 2.3.3 정렬
- 우선순위순 (high → low)
- 마감일순 (빠른 순)
- 생성일순 (최신 순)

---

### 2.4 AI 할 일 생성 기능

#### 2.4.1 기능 설명
- 사용자가 자연어 문장을 입력
- AI(Google Gemini API)가 문장을 분석하여 구조화된 할 일 데이터로 변환
- 변환 결과를 사용자에게 미리보기 제공 후 저장

#### 2.4.2 입력 예시
```
내일 오전 10시에 팀 회의 준비
```

#### 2.4.3 출력 예시
```json
{
  "title": "팀 회의 준비",
  "description": "내일 오전 10시에 있을 팀 회의를 위해 자료 작성하기",
  "created_date": "YYYY-MM-DD HH:MM",
  "due_date": "YYYY-MM-DD 10:00",
  "priority": "high",
  "category": ["업무"],
  "completed": false
}
```

---

### 2.5 AI 요약 및 분석 기능

#### 2.5.1 일일 요약
- 오늘 완료된 할 일 목록
- 미완료 및 지연된 할 일 요약

#### 2.5.2 주간 요약
- 주간 전체 할 일 수
- 완료율(%)
- 카테고리별 분포
- AI 기반 간단한 피드백 문장 제공

---

## 3. 화면 구성 (UI/UX)

### 3.1 로그인 / 회원가입 화면
- 이메일 입력
- 비밀번호 입력
- 로그인 / 회원가입 전환
- 에러 메시지 표시

---

### 3.2 할 일 관리 메인 화면
- 상단
  - 로그아웃 버튼
  - AI 요약 버튼
- 입력 영역
  - 일반 할 일 추가
  - AI 할 일 생성 입력창
- 검색 / 필터 / 정렬 UI
- 할 일 리스트
  - 제목
  - 마감일
  - 우선순위 표시
  - 완료 체크박스
  - 수정 / 삭제 버튼

---

### 3.3 통계 및 분석 화면 (확장)
- 주간 완료율 차트
- 카테고리별 할 일 분포
- 일자별 활동량 그래프

---

## 4. 기술 스택

### 4.1 Frontend
- Next.js (App Router)
- Tailwind CSS
- shadcn/ui
- TypeScript

### 4.2 Backend / Infra
- Supabase
  - Auth
  - Postgres Database
  - Row Level Security (RLS)

### 4.3 AI
- Google Gemini API
- AI SDK 활용 (Server Actions 또는 API Route)

---

## 5. 데이터베이스 설계 (Supabase)

### 5.1 users (인증)
- Supabase Auth 기본 테이블 사용
- 이메일, 비밀번호는 `auth.users` 테이블에서 자동 관리
- 추가 사용자 정보는 `user_metadata` 또는 `profiles` 테이블 사용

---

### 5.2 profiles (사용자 프로필)

사용자의 추가 정보를 저장하는 테이블

| 컬럼명 | 타입 | 설명 |
|------|------|------|
| id | uuid | PK, auth.users.id 참조 |
| name | text | 사용자 이름 |
| avatar_url | text | 프로필 이미지 URL (선택) |
| created_at | timestamptz | 생성일 |
| updated_at | timestamptz | 수정일 |

#### RLS 정책
- SELECT: 모든 사용자 조회 가능 (공개 프로필)
- INSERT: 본인 프로필 생성만 가능 (id = auth.uid())
- UPDATE: 본인 프로필 수정만 가능 (id = auth.uid())
- DELETE: 본인 프로필 삭제만 가능 (id = auth.uid())

#### 참고: user_metadata 사용 방법
간단한 사용자 정보(이름)만 필요한 경우, 별도 테이블 없이 Supabase Auth의 `user_metadata`에 저장 가능:

```typescript
// 회원가입 시
const { data, error } = await supabase.auth.signUp({
  email,
  password,
  options: {
    data: {
      name: '홍길동', // user_metadata에 저장
    },
  },
});

// 사용자 정보 조회 시
const { data: { user } } = await supabase.auth.getUser();
console.log(user?.user_metadata?.name); // '홍길동'
```

---

### 5.3 todos

| 컬럼명 | 타입 | 설명 |
|------|------|------|
| id | uuid | PK |
| user_id | uuid | users.id (FK) |
| title | text | 할 일 제목 |
| description | text | 상세 설명 |
| created_date | timestamptz | 생성일 |
| due_date | timestamptz | 마감일 |
| priority | text | high / medium / low |
| category | text[] | 카테고리 |
| completed | boolean | 완료 여부 |

#### RLS 정책
- user_id = auth.uid() 인 경우만 SELECT / INSERT / UPDATE / DELETE 허용

---

## 6. 테이블 관계

```
auth.users (Supabase Auth)
    ↓ 1:1
profiles (사용자 프로필)
    ↓ 1:N
todos (할 일)
```

---

## 7. 비기능 요구사항

- 반응형 UI 지원 (모바일/데스크탑)
- 초기 로딩 속도 최적화
- 인증 및 데이터 접근 보안 강화
- 에러 처리 및 사용자 피드백 명확화

---

## 8. 향후 확장 아이디어

- 알림 (이메일/푸시)
- 캘린더 연동
- 팀 단위 할 일 공유
- AI 일정 추천

---

**문서 버전:** v1.0  
**작성일:** 2026-01-04
