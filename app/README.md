# AI 할 일 관리 - 메인 페이지

PRD 문서를 기반으로 구성된 메인 애플리케이션 페이지입니다.

## 📋 페이지 구조

### 1. **Header (헤더)**
상단 고정 헤더로 다음 요소를 포함합니다:

#### 좌측
- **서비스 로고**: CheckCircle 아이콘
- **서비스명**: "AI 할 일 관리"
- **서브 타이틀**: "스마트한 일정 관리"

#### 우측
- **사용자 아바타**: 이니셜 표시
- **드롭다운 메뉴**:
  - 사용자 이름 및 이메일 표시
  - 프로필 메뉴
  - 설정 메뉴
  - 로그아웃 버튼

### 2. **Toolbar (툴바)**
검색, 필터, 정렬 기능을 제공합니다:

#### 검색
- 제목 및 설명에서 부분 일치 검색
- 실시간 검색 지원
- 검색어 초기화 버튼

#### 필터
- **상태**: 전체 / 진행 중 / 완료 / 지연
- **우선순위**: 전체 / 높음 / 보통 / 낮음
- **카테고리**: 업무, 개인, 학습, 기타 (다중 선택)

#### 정렬
- 우선순위순 (높음 → 낮음)
- 마감일순 (빠른 순)
- 생성일순 (최신 순)

### 3. **Main Area (본문)**

#### 좌측 (액션 영역)
- **새 할 일 추가 버튼**: 일반 할 일 추가 다이얼로그 열기
- **AI로 생성하기 버튼**: AI 할 일 생성 다이얼로그 열기 (준비 중)
- **통계 카드**: 전체/진행 중/완료 할 일 개수 표시

#### 우측 (할 일 목록)
- **제목 및 개수**: 필터링된 할 일 개수 표시
- **TodoList 컴포넌트**: 할 일 카드 목록 표시
  - 각 카드는 TodoCard 컴포넌트로 구성
  - 완료 체크박스
  - 우선순위 및 카테고리 뱃지
  - 마감일 표시
  - 수정/삭제 버튼

## 🎨 레이아웃

### 반응형 디자인

```
데스크탑 (lg 이상):
┌─────────────────────────────────────────┐
│  Header (고정)                           │
├─────────────────────────────────────────┤
│  Toolbar (검색/필터/정렬)                 │
├──────────────┬──────────────────────────┤
│  액션 영역   │  할 일 목록               │
│  (1/3 너비)  │  (2/3 너비)              │
│              │                          │
│  [추가 버튼] │  [Todo Card 1]           │
│  [AI 버튼]   │  [Todo Card 2]           │
│  [통계]      │  [Todo Card 3]           │
│              │  ...                     │
└──────────────┴──────────────────────────┘

모바일/태블릿 (lg 미만):
┌─────────────────────────────────────────┐
│  Header (고정)                           │
├─────────────────────────────────────────┤
│  Toolbar (검색/필터/정렬)                 │
├─────────────────────────────────────────┤
│  액션 영역 (전체 너비)                    │
│  [추가 버튼]                             │
│  [AI 버튼]                               │
│  [통계]                                  │
├─────────────────────────────────────────┤
│  할 일 목록 (전체 너비)                   │
│  [Todo Card 1]                          │
│  [Todo Card 2]                          │
│  [Todo Card 3]                          │
│  ...                                    │
└─────────────────────────────────────────┘
```

## 📊 Mock 데이터

현재 5개의 샘플 할 일이 포함되어 있습니다:

1. **프로젝트 기획서 작성** (높음, 업무, 진행 중)
2. **TypeScript 강의 듣기** (보통, 학습, 진행 중)
3. **주간 회의 참석** (높음, 업무, 완료)
4. **운동하기** (낮음, 개인, 진행 중)
5. **책 읽기** (낮음, 학습+개인, 진행 중)

## 🔧 주요 기능

### 할 일 추가
```typescript
// 새 할 일 추가 버튼 클릭
→ 다이얼로그 열림
→ TodoForm 컴포넌트 표시
→ 폼 제출
→ 목록에 추가
→ 다이얼로그 닫힘
```

### 할 일 수정
```typescript
// 할 일 카드의 수정 버튼 클릭
→ 다이얼로그 열림
→ TodoForm 컴포넌트에 기존 데이터 로드
→ 폼 제출
→ 목록 업데이트
→ 다이얼로그 닫힘
```

### 완료 상태 토글
```typescript
// 체크박스 클릭
→ 즉시 상태 변경
→ 카드 스타일 업데이트 (투명도 조정)
```

### 할 일 삭제
```typescript
// 삭제 버튼 클릭
→ 확인 다이얼로그 표시
→ 확인 시 목록에서 제거
```

### 검색 및 필터링
```typescript
// 검색어 입력 또는 필터 변경
→ getFilteredAndSortedTodos() 실행
→ 필터링 및 정렬 적용
→ 화면 업데이트
```

## 🚀 사용 방법

### 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:3000` 접속

### 기능 테스트

1. **할 일 추가**
   - "새 할 일 추가" 버튼 클릭
   - 폼 입력 후 "추가하기" 클릭

2. **검색**
   - 상단 검색창에 키워드 입력
   - 실시간으로 목록 필터링

3. **필터**
   - 상태/우선순위 드롭다운 선택
   - 카테고리 뱃지 클릭
   - 여러 필터 조합 가능

4. **정렬**
   - 정렬 기준 드롭다운에서 선택
   - 우선순위순/마감일순/생성일순

5. **완료 처리**
   - 카드의 체크박스 클릭
   - 완료된 할 일은 투명하게 표시

6. **수정/삭제**
   - 카드의 연필 아이콘: 수정
   - 카드의 휴지통 아이콘: 삭제

## 📦 사용된 컴포넌트

### 레이아웃 컴포넌트
- `Header` - 상단 헤더
- `Toolbar` - 검색/필터/정렬 툴바

### Todo 컴포넌트
- `TodoForm` - 할 일 추가/수정 폼
- `TodoList` - 할 일 목록
- `TodoCard` - 개별 할 일 카드

### shadcn/ui 컴포넌트
- `Button` - 버튼
- `Dialog` - 다이얼로그
- `Input` - 입력 필드
- `Select` - 선택 드롭다운
- `Badge` - 뱃지
- `Avatar` - 아바타
- `DropdownMenu` - 드롭다운 메뉴

## 🔗 API 연동 준비

현재는 Mock 데이터를 사용하고 있으며, 실제 API 연동을 위해서는 다음 부분을 구현해야 합니다:

### 1. Supabase 클라이언트 설정

```typescript
// lib/supabase/client.ts
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

export const supabase = createClientComponentClient();
```

### 2. 할 일 CRUD API

```typescript
// lib/api/todos.ts

// 조회
export const fetchTodos = async () => {
  const { data, error } = await supabase
    .from('todos')
    .select('*')
    .order('created_date', { ascending: false });
  return data;
};

// 추가
export const createTodo = async (todo: CreateTodoInput) => {
  const { data, error } = await supabase
    .from('todos')
    .insert([todo])
    .select()
    .single();
  return data;
};

// 수정
export const updateTodo = async (id: string, updates: UpdateTodoInput) => {
  const { data, error } = await supabase
    .from('todos')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  return data;
};

// 삭제
export const deleteTodo = async (id: string) => {
  const { error } = await supabase
    .from('todos')
    .delete()
    .eq('id', id);
};
```

### 3. 페이지에서 사용

```typescript
// app/page.tsx

// 초기 데이터 로드
useEffect(() => {
  const loadTodos = async () => {
    const data = await fetchTodos();
    setTodos(data);
  };
  loadTodos();
}, []);

// 할 일 추가
const handleCreateTodo = async (data: CreateTodoInput) => {
  const newTodo = await createTodo(data);
  setTodos((prev) => [newTodo, ...prev]);
};
```

## 🎯 향후 개선 사항

- [ ] Supabase 실시간 구독 (실시간 동기화)
- [ ] AI 할 일 생성 기능 구현
- [ ] AI 요약 및 분석 기능
- [ ] 통계 차트 추가
- [ ] 무한 스크롤 또는 페이지네이션
- [ ] 드래그 앤 드롭으로 우선순위 변경
- [ ] 다크 모드 토글
- [ ] 알림 기능
- [ ] 내보내기/가져오기 기능

## 🔗 관련 문서

- [PRD 문서](../docs/PRD.md)
- [프로젝트 규칙](../.cursor/rules/project-rules.mdc)
- [Todo 컴포넌트](../components/todo/README.md)
- [로그인 페이지](./login/page.tsx)
- [회원가입 페이지](./signup/page.tsx)

