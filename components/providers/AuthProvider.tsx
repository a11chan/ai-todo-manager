'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

/**
 * 인증 컨텍스트 타입
 */
interface AuthContextType {
  user: User | null;
  loading: boolean;
}

/**
 * 인증 컨텍스트 생성
 */
const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
});

/**
 * 인증 상태를 제공하는 Provider 컴포넌트
 * - 로그인/로그아웃 상태를 실시간으로 추적
 * - 모든 하위 컴포넌트에서 useAuth() 훅으로 접근 가능
 */
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    // 초기 사용자 정보 가져오기
    const getUser = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        setUser(user);
      } catch (error) {
        console.error('사용자 정보 조회 오류:', error);
      } finally {
        setLoading(false);
      }
    };

    getUser();

    // 인증 상태 변화 구독
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event);

      if (session?.user) {
        setUser(session.user);
      } else {
        setUser(null);
      }

      // 로그인/로그아웃 시 페이지 새로고침
      if (event === 'SIGNED_IN') {
        router.refresh();
      } else if (event === 'SIGNED_OUT') {
        router.push('/login');
        router.refresh();
      }
    });

    // 클린업
    return () => {
      subscription.unsubscribe();
    };
  }, [router, supabase.auth]);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * 인증 상태를 사용하는 훅
 * @returns {AuthContextType} 사용자 정보 및 로딩 상태
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

