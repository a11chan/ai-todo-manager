# Public 폴더 - 이미지 및 정적 파일

이 폴더에는 프로젝트의 정적 파일들이 위치합니다.

## 🖼️ 필요한 이미지 파일

### 1. Open Graph 이미지 (SNS 공유용)
- **파일명**: `og-image.png`
- **크기**: 1200x630px
- **형식**: PNG 또는 JPG
- **상태**: ⚠️ **추가 필요**

#### 디자인 가이드
```
┌─────────────────────────────────────────────┐
│                                             │
│           ✅ AI 할 일 관리 서비스            │
│                                             │
│     AI가 도와주는 똑똑한 할 일 관리 서비스   │
│                                             │
└─────────────────────────────────────────────┘
```
- 배경: 그라데이션 블루 (`#3b82f6` → `#8b5cf6`)
- 텍스트: 흰색, 굵은 서체
- 로고/아이콘: 체크마크 (✅) 또는 커스텀 로고

---

### 2. 파비콘 (브라우저 탭 아이콘)
- **파일명**: `favicon.ico`
- **크기**: 16x16, 32x32, 48x48 (멀티 사이즈)
- **형식**: ICO
- **상태**: ⚠️ **추가 필요**

---

### 3. SVG 아이콘
- **파일명**: `icon.svg`
- **형식**: SVG (벡터)
- **상태**: ⚠️ **추가 필요**

예시 SVG:
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect width="100" height="100" rx="20" fill="#3b82f6"/>
  <path d="M30 50 L45 65 L70 35" stroke="white" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

---

### 4. Apple Touch Icon (iOS 홈 화면)
- **파일명**: `apple-icon.png`
- **크기**: 180x180px
- **형식**: PNG
- **상태**: ⚠️ **추가 필요**

---

## 🛠️ 빠른 생성 방법

### 방법 1: Canva (추천, 무료)
1. https://www.canva.com/ 접속
2. "Facebook Post" 템플릿 선택 (1200x630)
3. 텍스트 입력: "AI 할 일 관리 서비스"
4. 배경: 그라데이션 블루
5. 다운로드: PNG

### 방법 2: Figma
1. https://www.figma.com/ 접속
2. 새 프레임: 1200x630
3. 디자인 작성
4. Export → PNG

### 방법 3: AI 생성
- **Midjourney 프롬프트**: 
  ```
  modern todo app logo, checkmark icon, blue gradient background, 
  minimalist design, flat illustration, 1200x630
  ```

---

## 📁 파일 구조

```
public/
├── og-image.png          # ⚠️ 추가 필요 (1200x630)
├── favicon.ico           # ⚠️ 추가 필요 (16x16, 32x32)
├── icon.svg              # ⚠️ 추가 필요 (벡터)
├── apple-icon.png        # ⚠️ 추가 필요 (180x180)
├── next.svg              # ✅ 기본 제공
├── vercel.svg            # ✅ 기본 제공
└── README.md             # ✅ 이 파일
```

---

## ✅ 체크리스트

이미지 추가 후 다음을 확인하세요:

- [ ] `og-image.png` 추가 (1200x630px)
- [ ] `favicon.ico` 추가 (16x16, 32x32)
- [ ] `icon.svg` 추가
- [ ] `apple-icon.png` 추가 (180x180px)
- [ ] 브라우저에서 파비콘 확인 (`http://localhost:3000/favicon.ico`)
- [ ] Facebook Sharing Debugger 테스트
- [ ] Twitter Card Validator 테스트

---

## 📚 더 알아보기

상세한 가이드는 [`docs/SEO_SETUP.md`](../docs/SEO_SETUP.md)를 참조하세요.

---

**참고**: 이 파일들은 배포 전에 반드시 추가되어야 SNS 공유와 검색 엔진 최적화가 제대로 작동합니다.
