import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

/**
 * 서버 컴포넌트 및 Server Actions에서 사용하는 Supabase 클라이언트 생성
 * - App Router의 서버 사이드에서 사용
 * - 쿠키 기반 세션 관리
 */
export const createClient = async () => {
  const cookieStore = await cookies();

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

  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // 서버 컴포넌트에서 쿠키 설정 시도 시 무시
          // Server Actions나 Route Handlers에서만 쿠키 설정 가능
        }
      },
    },
  });
};

