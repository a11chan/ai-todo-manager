import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // 기본 메타데이터
  title: {
    default: "AI 할 일 관리 서비스",
    template: "%s | AI 할 일 관리", // 하위 페이지에서 사용
  },
  description: "AI가 도와주는 똑똑한 할 일 관리 서비스",
  keywords: [
    "할 일 관리",
    "TODO",
    "AI",
    "인공지능",
    "생산성",
    "일정 관리",
    "작업 관리",
    "스마트 플래너",
    "Gemini",
  ],
  authors: [{ name: "AI Todo Manager Team" }],
  creator: "AI Todo Manager",
  
  // 검색 엔진 최적화
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  
  // Open Graph (Facebook, LinkedIn, Kakao 등)
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "https://ai-todo-manager.vercel.app", // 배포 후 실제 도메인으로 변경
    siteName: "AI 할 일 관리 서비스",
    title: "AI 할 일 관리 서비스",
    description: "AI가 도와주는 똑똑한 할 일 관리 서비스",
    images: [
      {
        url: "/og-image.png", // 추후 실제 이미지로 교체 (1200x630 권장)
        width: 1200,
        height: 630,
        alt: "AI 할 일 관리 서비스 미리보기",
      },
    ],
  },
  
  // Twitter Card
  twitter: {
    card: "summary_large_image",
    title: "AI 할 일 관리 서비스",
    description: "AI가 도와주는 똑똑한 할 일 관리 서비스",
    images: ["/og-image.png"], // 추후 실제 이미지로 교체
    creator: "@aitodomanager", // 실제 Twitter 계정으로 변경
  },
  
  // Viewport (모바일 최적화)
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
    userScalable: true,
  },
  
  // 테마 컬러 (브라우저 UI 색상)
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#3b82f6" }, // primary-500
    { media: "(prefers-color-scheme: dark)", color: "#1e40af" }, // primary-700
  ],
  
  // 아이콘
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  
  // 기타
  category: "productivity",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
