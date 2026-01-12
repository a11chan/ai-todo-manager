'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CheckCircle2, LogOut, Settings, User, Loader2 } from 'lucide-react';
import { handleLogout } from '@/lib/auth/logout';
import { useAuth } from '@/components/providers/AuthProvider';

/**
 * 상단 헤더 컴포넌트
 * - 서비스 로고 및 이름 표시
 * - 현재 로그인한 사용자 정보 표시 (실시간)
 * - 로그아웃 버튼
 */
export const Header = () => {
  const router = useRouter();
  const { user, loading: isLoading } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // 사용자 정보 추출
  const userName = user?.user_metadata?.name || user?.email?.split('@')[0] || '사용자';
  const userEmail = user?.email || 'user@example.com';

  /**
   * 사용자 이니셜 추출
   */
  const getUserInitials = (name: string): string => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  /**
   * 로그아웃 핸들러
   */
  const handleLogoutClick = async () => {
    try {
      setIsLoggingOut(true);

      // 로그아웃 처리 (AuthProvider가 자동으로 리다이렉트 처리)
      const result = await handleLogout();

      if (!result.success) {
        // 에러 발생 시 알림
        alert(result.error);
        setIsLoggingOut(false);
      }
      // 성공 시 AuthProvider의 onAuthStateChange가 자동으로 리다이렉트 처리
    } catch (error) {
      console.error('로그아웃 처리 오류:', error);
      alert('로그아웃 중 오류가 발생했습니다.');
      setIsLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        {/* 로고 및 서비스명 */}
        <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary text-primary-foreground">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold">AI 할 일 관리</h1>
            <p className="text-xs text-muted-foreground hidden sm:block">
              스마트한 일정 관리
            </p>
          </div>
        </Link>

        {/* 사용자 메뉴 */}
        <div className="flex items-center gap-2">
          {isLoading ? (
            <Skeleton className="h-10 w-10 rounded-full" />
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src="" alt={userName} />
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {getUserInitials(userName)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{userName}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    {userEmail}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="mr-2 h-4 w-4" />
                <span>프로필</span>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                <span>설정</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={handleLogoutClick}
                disabled={isLoggingOut}
              >
                {isLoggingOut ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    <span>로그아웃 중...</span>
                  </>
                ) : (
                  <>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>로그아웃</span>
                  </>
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
};

