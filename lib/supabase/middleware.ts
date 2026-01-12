import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Next.js Middleware에서 사용하는 Supabase 클라이언트 생성
 * - 인증 상태 확인 및 세션 갱신
 * - 보호된 라우트 접근 제어
 */
export const updateSession = async (request: NextRequest) => {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // NEXT_PUBLIC_SUPABASE_ANON_KEY (표준) 또는 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (대체) 지원
  const supabaseKey = 
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      '⚠️ Supabase 환경 변수가 설정되지 않았습니다.\n\n' +
      '.env.local 파일에 다음 환경 변수를 추가해주세요:\n\n' +
      'NEXT_PUBLIC_SUPABASE_URL=your_supabase_url\n' +
      'NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key\n\n' +
      '자세한 내용은 lib/supabase/README.md를 참고하세요.'
    );
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // 사용자 세션 갱신 (중요: getUser()를 호출하지 않으면 세션이 갱신되지 않음)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return { supabaseResponse, user };
};

