import { createClient } from '@/lib/supabase/client';

/**
 * 로그아웃 처리 함수
 * - Supabase 세션 종료
 * - 클라이언트 컴포넌트에서 사용
 */
export const handleLogout = async (): Promise<{ success: boolean; error?: string }> => {
  try {
    const supabase = createClient();
    
    // Supabase 로그아웃
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('로그아웃 오류:', error);
      return {
        success: false,
        error: '로그아웃 중 오류가 발생했습니다. 다시 시도해주세요.',
      };
    }

    return { success: true };
  } catch (err) {
    console.error('로그아웃 처리 오류:', err);
    return {
      success: false,
      error: '로그아웃 중 예상치 못한 오류가 발생했습니다.',
    };
  }
};

/**
 * 로그아웃 후 리다이렉트가 포함된 함수
 * - 로그아웃 후 자동으로 로그인 페이지로 이동
 */
export const logoutAndRedirect = async (router: any): Promise<void> => {
  const result = await handleLogout();

  if (result.success) {
    // 로그인 페이지로 리다이렉트
    router.push('/login');
    router.refresh(); // 서버 컴포넌트 새로고침
  } else {
    // 에러 발생 시 알림
    alert(result.error);
  }
};

