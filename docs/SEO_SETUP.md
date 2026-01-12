# SEO 및 메타데이터 설정 가이드

## 📋 개요

이 프로젝트는 Next.js 15의 Metadata API를 사용하여 검색 엔진 최적화(SEO)와 SNS 공유를 위한 메타데이터를 설정했습니다.

---

## 🎯 설정된 메타데이터

### 1. 기본 메타데이터
- **Title**: "AI 할 일 관리 서비스" (템플릿 포함)
- **Description**: "AI가 도와주는 똑똑한 할 일 관리 서비스"
- **Keywords**: 할 일 관리, TODO, AI, 인공지능, 생산성, 일정 관리 등
- **Authors**: AI Todo Manager Team
- **Language**: 한국어 (ko)

### 2. Open Graph (SNS 공유)
Facebook, LinkedIn, Kakao 등 SNS에서 링크 공유 시 표시되는 정보:
- Type: website
- Locale: ko_KR
- Site Name: AI 할 일 관리 서비스
- Image: 1200x630px (추후 추가 필요)

### 3. Twitter Card
Twitter/X에서 링크 공유 시 표시되는 카드:
- Card Type: summary_large_image
- Creator: @aitodomanager (실제 계정으로 변경 필요)

### 4. 검색 엔진 최적화
- **Robots**: index, follow (검색 허용)
- **Google Bot**: 이미지, 동영상, 스니펫 미리보기 허용

### 5. 테마 컬러
브라우저 UI 색상 (주소창, 탭 등):
- 라이트 모드: `#3b82f6` (primary-500)
- 다크 모드: `#1e40af` (primary-700)

---

## 🖼️ 필요한 이미지 파일

프로젝트의 `public/` 폴더에 다음 이미지들을 추가해야 합니다:

### 1. Open Graph 이미지 (필수)
- **파일명**: `og-image.png`
- **권장 크기**: 1200x630px
- **형식**: PNG 또는 JPG
- **용량**: 8MB 이하 (가능한 1MB 이하)
- **용도**: Facebook, LinkedIn, Kakao 등 SNS 공유

#### 디자인 가이드
- 서비스 로고 또는 아이콘 포함
- 서비스명: "AI 할 일 관리 서비스"
- 간단한 태그라인: "AI가 도와주는 똑똑한 할 일 관리"
- 브랜드 컬러 사용: `#3b82f6` (primary blue)
- 텍스트는 중앙 배치, 여백 충분히
- 모바일 미리보기도 고려

### 2. 파비콘 (Favicon)
- **파일명**: `favicon.ico`
- **크기**: 16x16, 32x32, 48x48 (멀티 사이즈)
- **형식**: ICO
- **용도**: 브라우저 탭, 북마크

### 3. SVG 아이콘
- **파일명**: `icon.svg`
- **형식**: SVG (벡터)
- **용도**: 최신 브라우저 파비콘

### 4. Apple Touch Icon
- **파일명**: `apple-icon.png`
- **크기**: 180x180px
- **형식**: PNG
- **용도**: iOS 홈 화면에 추가 시 아이콘

---

## 🛠️ OG 이미지 생성 도구

### 1. 온라인 도구
- **Canva**: https://www.canva.com/
  - 무료 템플릿 다양
  - "Facebook Post" 템플릿 → 1200x630 사용
- **Figma**: https://www.figma.com/
  - 프로페셔널한 디자인
  - 컴포넌트 재사용 가능
- **OG Image Generator**: https://og-playground.vercel.app/
  - Vercel 제공, 코드로 생성 가능

### 2. AI 도구
- **Midjourney**, **DALL-E**, **Stable Diffusion**
  - 프롬프트: "modern todo app interface, blue gradient, clean design, 1200x630"

### 3. 직접 제작
```html
<!-- 간단한 HTML + Canvas 예시 -->
<div style="
  width: 1200px;
  height: 630px;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: white;
  font-family: sans-serif;
">
  <div style="font-size: 80px; font-weight: bold; margin-bottom: 20px;">
    ✅ AI 할 일 관리
  </div>
  <div style="font-size: 40px; opacity: 0.9;">
    AI가 도와주는 똑똑한 할 일 관리 서비스
  </div>
</div>
```

---

## 🔧 배포 전 체크리스트

### 1. 이미지 파일 확인
- [ ] `public/og-image.png` (1200x630px)
- [ ] `public/favicon.ico` (16x16, 32x32)
- [ ] `public/icon.svg`
- [ ] `public/apple-icon.png` (180x180px)

### 2. 메타데이터 URL 업데이트
`app/layout.tsx`에서 다음 URL들을 실제 배포 도메인으로 변경:

```typescript
openGraph: {
  url: "https://your-domain.com", // ← 변경 필요
  // ...
},
```

### 3. Twitter 계정 업데이트
실제 Twitter/X 계정이 있다면:

```typescript
twitter: {
  creator: "@your_twitter_handle", // ← 변경 필요
  // ...
},
```

### 4. 검증 도구로 테스트
배포 후 다음 도구들로 메타데이터가 올바르게 표시되는지 확인:

- **Facebook Sharing Debugger**: https://developers.facebook.com/tools/debug/
- **Twitter Card Validator**: https://cards-dev.twitter.com/validator
- **LinkedIn Post Inspector**: https://www.linkedin.com/post-inspector/
- **Google Search Console**: https://search.google.com/search-console

---

## 📊 SEO 모범 사례

### 1. Title 태그
- ✅ 60자 이내 (검색 결과에서 잘림 방지)
- ✅ 서비스명 + 간단한 설명
- ✅ 키워드 포함 (자연스럽게)

### 2. Description
- ✅ 155-160자 이내
- ✅ 서비스 가치 제안 명확히
- ✅ 행동 유도 문구 포함 (선택)

### 3. Keywords
- ✅ 5-10개의 관련 키워드
- ✅ 사용자가 검색할 법한 단어
- ✅ 경쟁사 분석 후 선정

### 4. OG 이미지
- ✅ 텍스트는 크고 굵게 (모바일에서도 읽기 쉽게)
- ✅ 로고/아이콘 명확히
- ✅ 브랜드 컬러 일관성
- ✅ 안전 영역 준수 (가장자리 50px 여백)

---

## 🔍 추가 개선 사항

### 1. Structured Data (JSON-LD)
검색 결과에 리치 스니펫 표시를 위해 추가 고려:

```typescript
// app/layout.tsx 또는 특정 페이지
export default function Layout() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'AI 할 일 관리 서비스',
    applicationCategory: 'ProductivityApplication',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'KRW',
    },
  };

  return (
    <html>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

### 2. Sitemap
검색 엔진 크롤링 최적화:

```typescript
// app/sitemap.ts
import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://your-domain.com',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: 'https://your-domain.com/login',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    // ...
  ];
}
```

### 3. Robots.txt
크롤링 규칙:

```typescript
// app/robots.ts
import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/api/',
    },
    sitemap: 'https://your-domain.com/sitemap.xml',
  };
}
```

---

## 📚 참고 자료

- [Next.js Metadata API](https://nextjs.org/docs/app/building-your-application/optimizing/metadata)
- [Open Graph Protocol](https://ogp.me/)
- [Twitter Cards](https://developer.twitter.com/en/docs/twitter-for-websites/cards/overview/abouts-cards)
- [Google Search Central](https://developers.google.com/search)
- [Schema.org](https://schema.org/)

---

## ✅ 완료 체크리스트

배포 전 최종 확인:

- [ ] OG 이미지 제작 및 추가 (`public/og-image.png`)
- [ ] 파비콘 제작 및 추가 (`public/favicon.ico`)
- [ ] Apple Touch Icon 추가 (`public/apple-icon.png`)
- [ ] 배포 도메인 URL 업데이트 (`app/layout.tsx`)
- [ ] Twitter 계정 업데이트 (선택)
- [ ] Facebook Sharing Debugger 테스트
- [ ] Twitter Card Validator 테스트
- [ ] Google Search Console 등록
- [ ] Sitemap 생성 (선택)
- [ ] Robots.txt 설정 (선택)
- [ ] Structured Data 추가 (선택)

---

**마지막 업데이트**: 2026-01-13
