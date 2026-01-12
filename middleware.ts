import { updateSession } from '@/lib/supabase/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Next.js Middleware
 * - 인증 상태 확인
 * - 보호된 라우트 접근 제어
 * - 세션 자동 갱신
 */
export async function middleware(request: NextRequest) {
  const { supabaseResponse, user } = await updateSession(request);

  const pathname = request.nextUrl.pathname;

  // 공개 경로 (인증 불필요)
  const publicPaths = ['/login', '/signup', '/forgot-password', '/terms', '/privacy'];
  const isPublicPath = publicPaths.some((path) => pathname.startsWith(path));

  // 공개 경로는 인증 체크 없이 통과
  if (isPublicPath) {
    // 단, 로그인한 사용자가 로그인/회원가입 페이지 접근 시 메인 페이지로 리다이렉트
    if ((pathname === '/login' || pathname === '/signup') && user) {
      const redirectTo = request.nextUrl.searchParams.get('redirectTo') || '/';
      return NextResponse.redirect(new URL(redirectTo, request.url));
    }
    return supabaseResponse;
  }

  // 나머지 모든 경로는 보호된 경로로 간주
  // 로그인하지 않은 사용자는 로그인 페이지로 리다이렉트
  if (!user) {
    const redirectUrl = new URL('/login', request.url);
    redirectUrl.searchParams.set('redirectTo', pathname);
    return NextResponse.redirect(redirectUrl);
  }

  return supabaseResponse;
}

/**
 * Middleware 적용 경로 설정
 * - 정적 파일, 이미지, favicon 등은 제외
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

