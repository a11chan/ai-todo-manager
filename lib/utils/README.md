# Utils - 유틸리티 함수

공통으로 사용되는 유틸리티 함수들을 모아둔 폴더입니다.

## 📦 date.ts

날짜 및 시간 관련 유틸리티 함수들을 제공합니다.

### 주요 함수

#### `toDatetimeLocal(isoString)`

ISO 8601 형식의 UTC 타임스탬프를 `datetime-local` input 형식으로 변환합니다.

```typescript
import { toDatetimeLocal } from '@/lib/utils/date';

// DB에서 가져온 UTC 시간
const utcTime = "2026-01-05T06:00:00.000Z";

// datetime-local input에 표시할 로컬 시간
const localTime = toDatetimeLocal(utcTime);
// 한국(UTC+9): "2026-01-05T15:00"
```

**용도:**
- DB에서 가져온 날짜를 `<input type="datetime-local">`에 표시할 때
- 수정 폼에 기존 날짜 값을 채울 때

---

#### `fromDatetimeLocal(datetimeLocal)`

`datetime-local` input 값을 ISO 8601 형식의 UTC 타임스탬프로 변환합니다.

```typescript
import { fromDatetimeLocal } from '@/lib/utils/date';

// 사용자가 입력한 로컬 시간
const localTime = "2026-01-05T15:00";

// DB에 저장할 UTC 시간
const utcTime = fromDatetimeLocal(localTime);
// 한국(UTC+9): "2026-01-05T06:00:00.000Z"
```

**용도:**
- `<input type="datetime-local">`에서 입력받은 값을 API에 전달할 때
- 폼 제출 시 날짜 데이터 변환

---

#### `formatDate(dateString, formatString?)`

날짜 문자열을 한국어 형식으로 포맷팅합니다.

```typescript
import { formatDate } from '@/lib/utils/date';

const date = "2026-01-05T15:30:00.000Z";

// 기본 포맷
formatDate(date);
// "2026년 01월 05일 15:30"

// 날짜만
formatDate(date, 'date-only');
// "2026년 01월 05일"

// 짧은 포맷
formatDate(date, 'short');
// "01/05 15:30"
```

**용도:**
- 할 일 카드에 마감일 표시
- 목록에 날짜 표시

---

#### `isPast(dateString)`

날짜가 과거인지 확인합니다.

```typescript
import { isPast } from '@/lib/utils/date';

const pastDate = "2025-12-31T23:59:59.000Z";
const futureDate = "2026-12-31T23:59:59.000Z";

isPast(pastDate);   // true
isPast(futureDate); // false
```

**용도:**
- 마감일이 지났는지 확인
- 지연된 할 일 표시

---

#### `getDaysRemaining(dateString)`

마감일까지 남은 일수를 계산합니다.

```typescript
import { getDaysRemaining } from '@/lib/utils/date';

const dueDate = "2026-01-10T00:00:00.000Z";

getDaysRemaining(dueDate);
// 5 (5일 남음)
// 과거 날짜는 음수 반환
```

**용도:**
- "D-5" 같은 카운트다운 표시
- 우선순위 정렬

---

## 🔧 타임존 처리 원리

### 문제

브라우저의 `<input type="datetime-local">`은:
- 사용자의 로컬 타임존으로 날짜/시간을 표시
- 값은 `"YYYY-MM-DDTHH:mm"` 형식 (타임존 정보 없음)
- 예: `"2026-01-05T14:30"`

이 값을 그대로 서버에 전송하면:
- 서버는 이를 UTC로 해석할 수 있음
- 또는 로컬 타임존으로 해석할 수 있음
- 결과적으로 시간 차이 발생

### 예시 (한국 시간, UTC+9)

**사용자 입력:**
```
2026년 1월 5일 오후 2시 30분
```

**datetime-local 값:**
```
"2026-01-05T14:30"
```

**잘못된 처리 (타임존 무시):**
```
DB 저장: "2026-01-05T14:30:00.000Z" (UTC)
브라우저 표시: 2026년 1월 5일 오후 11시 30분 (KST)
❌ 9시간 차이 발생!
```

**올바른 처리 (fromDatetimeLocal 사용):**
```
입력: "2026-01-05T14:30" (KST로 해석)
변환: "2026-01-05T05:30:00.000Z" (UTC)
DB 저장: "2026-01-05T05:30:00.000Z"
브라우저 표시: 2026년 1월 5일 오후 2시 30분 (KST)
✅ 정확!
```

---

## 📋 사용 예시

### TodoForm에서 날짜 입력

```typescript
'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { toDatetimeLocal, fromDatetimeLocal } from '@/lib/utils/date';

export const TodoForm = ({ initialTodo, onSubmit }) => {
  // 수정 모드: UTC → 로컬
  const [dueDate, setDueDate] = useState(
    initialTodo?.due_date ? toDatetimeLocal(initialTodo.due_date) : ''
  );

  const handleSubmit = () => {
    const formData = {
      // 제출: 로컬 → UTC
      due_date: dueDate ? fromDatetimeLocal(dueDate) : undefined,
    };
    
    onSubmit(formData);
  };

  return (
    <Input
      type="datetime-local"
      value={dueDate}
      onChange={(e) => setDueDate(e.target.value)}
    />
  );
};
```

### TodoCard에서 날짜 표시

```typescript
'use client';

import { formatDate, isPast } from '@/lib/utils/date';

export const TodoCard = ({ todo }) => {
  const overdue = isPast(todo.due_date);

  return (
    <div>
      <span className={overdue ? 'text-red-500' : ''}>
        {formatDate(todo.due_date)}
      </span>
      {overdue && <span>지연됨!</span>}
    </div>
  );
};
```

---

## 🌍 타임존 변환 흐름

```
사용자 입력 (로컬)
    ↓
"2026-01-05T14:30" (datetime-local)
    ↓
fromDatetimeLocal()
    ↓
"2026-01-05T05:30:00.000Z" (UTC)
    ↓
Supabase DB 저장
    ↓
API 조회
    ↓
"2026-01-05T05:30:00.000Z" (UTC)
    ↓
formatDate() / toDatetimeLocal()
    ↓
"2026년 01월 05일 14:30" (로컬 표시)
```

---

## 🧪 테스트

```typescript
import { toDatetimeLocal, fromDatetimeLocal, formatDate } from '@/lib/utils/date';

// 테스트 1: UTC → 로컬
const utc = "2026-01-05T06:00:00.000Z";
console.log(toDatetimeLocal(utc));
// 한국: "2026-01-05T15:00"
// 미국(PST): "2026-01-04T22:00"

// 테스트 2: 로컬 → UTC
const local = "2026-01-05T15:00";
console.log(fromDatetimeLocal(local));
// 한국: "2026-01-05T06:00:00.000Z"
// 미국(PST): "2026-01-05T23:00:00.000Z"

// 테스트 3: 포맷팅
console.log(formatDate(utc));
// "2026년 01월 05일 15:00" (한국)
// "2026년 01월 04일 22:00" (미국 PST)
```

---

## 🔒 주의사항

1. **항상 UTC로 저장**
   - DB에는 항상 UTC 타임스탬프로 저장
   - `TIMESTAMPTZ` 타입 사용

2. **표시할 때만 로컬 변환**
   - 사용자에게 보여줄 때만 로컬 타임존으로 변환
   - `formatDate()` 또는 `toDatetimeLocal()` 사용

3. **datetime-local input 특징**
   - 타임존 정보 없음
   - 브라우저가 로컬 타임존으로 해석
   - 반드시 `fromDatetimeLocal()`로 변환 필요

4. **서버 컴포넌트에서는**
   - `new Date()` 사용 가능
   - 서버의 타임존에 영향받지 않음 (UTC 기준)

---

## 📚 관련 문서

- [MDN: datetime-local](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/datetime-local)
- [Date.prototype.toISOString()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toISOString)
- [타임존 이해하기](https://stackoverflow.com/questions/439630/how-do-you-create-a-javascript-date-object-with-a-set-timezone-without-using-a)

---

**업데이트**: 2026-01-04  
**버전**: 1.0.0

