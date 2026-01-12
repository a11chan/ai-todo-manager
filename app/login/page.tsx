'use client';

import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

/**
 * 로그인 페이지 컴포넌트 (실제 내용)
 */
const LoginPageContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMessage, setSuccessMessage] = useState('');

  /**
   * URL 파라미터 확인 (회원가입 성공, 이메일 확인 등)
   */
  useEffect(() => {
    const signup = searchParams.get('signup');
    const verified = searchParams.get('verified');

    if (signup === 'success') {
      setSuccessMessage('회원가입이 완료되었습니다! 로그인해주세요.');
    }
    if (verified === 'true') {
      setSuccessMessage('이메일 확인이 완료되었습니다! 로그인해주세요.');
    }
  }, [searchParams]);

  /**
   * Supabase 에러 메시지를 사용자 친화적인 한글로 변환
   */
  const getErrorMessage = (error: any): string => {
    const message = error?.message || '';
    
    // 개발 환경에서 상세 에러 로그
    if (process.env.NODE_ENV === 'development') {
      console.log('로그인 에러 상세:', {
        message,
        code: error?.code,
        status: error?.status,
        fullError: error,
      });
    }

    // Supabase 에러 메시지 매핑
    if (message.includes('Invalid login credentials')) {
      return '이메일 또는 비밀번호가 올바르지 않습니다. 회원가입을 하셨는지, 이메일과 비밀번호를 정확히 입력하셨는지 확인해주세요.';
    }
    if (message.includes('Email not confirmed')) {
      return '이메일 확인이 필요합니다. 가입 시 받은 이메일을 확인해주세요.';
    }
    if (message.includes('Email rate limit exceeded')) {
      return '너무 많은 로그인 시도가 발생했습니다. 잠시 후 다시 시도해주세요.';
    }
    if (message.includes('Invalid email')) {
      return '유효하지 않은 이메일 형식입니다.';
    }
    if (message.includes('User not found') || message.includes('user_not_found')) {
      return '등록되지 않은 이메일입니다. 회원가입을 먼저 진행해주세요.';
    }

    // 기본 에러 메시지
    return '로그인 중 오류가 발생했습니다. 다시 시도해주세요.';
  };

  /**
   * 폼 유효성 검사
   */
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // 이메일 검증
    if (!email.trim()) {
      newErrors.email = '이메일을 입력해주세요.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = '올바른 이메일 형식이 아닙니다.';
    }

    // 비밀번호 검증
    if (!password) {
      newErrors.password = '비밀번호를 입력해주세요.';
    } else if (password.length < 6) {
      newErrors.password = '비밀번호는 최소 6자 이상이어야 합니다.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * 로그인 제출 핸들러
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    // 유효성 검사
    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      const supabase = createClient();

      // Supabase Auth 로그인
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        throw signInError;
      }

      // 로그인 성공
      if (data.session) {
        // redirectTo 파라미터 확인
        const redirectTo = searchParams.get('redirectTo') || '/';
        
        // 리다이렉트
        router.push(redirectTo);
        router.refresh(); // 서버 컴포넌트 새로고침
      } else {
        throw new Error('세션을 생성할 수 없습니다.');
      }
    } catch (err) {
      console.error('로그인 오류:', err);
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      <div className="w-full max-w-md">
        {/* 서비스 로고 및 소개 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-primary-foreground mb-4">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold mb-2">AI 할 일 관리</h1>
          <p className="text-muted-foreground">
            AI가 도와주는 스마트한 일정 관리 서비스
          </p>
        </div>

        {/* 로그인 카드 */}
        <Card>
          <CardHeader>
            <CardTitle>로그인</CardTitle>
            <CardDescription>
              이메일과 비밀번호를 입력하여 로그인하세요.
            </CardDescription>
            {process.env.NODE_ENV === 'development' && (
              <Alert className="mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  <strong>개발 모드:</strong> 회원가입을 먼저 진행해주세요. 
                  로그인 문제가 있다면 브라우저 콘솔(F12)에서 상세 에러를 확인하세요.
                </AlertDescription>
              </Alert>
            )}
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {/* 성공 메시지 */}
              {successMessage && (
                <Alert className="bg-success/10 text-success border-success/20">
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>{successMessage}</AlertDescription>
                </Alert>
              )}

              {/* 전역 오류 메시지 */}
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* 이메일 입력 */}
              <div className="space-y-2">
                <Label htmlFor="email">
                  이메일 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  disabled={isLoading}
                  className={errors.email ? 'border-destructive' : ''}
                  autoComplete="email"
                  autoFocus
                />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email}</p>
                )}
              </div>

              {/* 비밀번호 입력 */}
              <div className="space-y-2">
                <Label htmlFor="password">
                  비밀번호 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="비밀번호를 입력하세요"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  disabled={isLoading}
                  className={errors.password ? 'border-destructive' : ''}
                  autoComplete="current-password"
                />
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password}</p>
                )}
              </div>

              {/* 비밀번호 찾기 링크 (추후 구현) */}
              <div className="text-right">
                <Link
                  href="/forgot-password"
                  className="text-sm text-primary hover:underline"
                  tabIndex={isLoading ? -1 : 0}
                >
                  비밀번호를 잊으셨나요?
                </Link>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-4">
              {/* 로그인 버튼 */}
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    로그인 중...
                  </>
                ) : (
                  '로그인'
                )}
              </Button>

              {/* 회원가입 링크 */}
              <div className="w-full">
                <div className="p-4 bg-muted rounded-lg text-center">
                  <p className="text-sm font-medium mb-2">처음 이용하시나요?</p>
                  <Link
                    href="/signup"
                    className="text-primary hover:underline font-semibold inline-flex items-center gap-1"
                    tabIndex={isLoading ? -1 : 0}
                  >
                    회원가입하러 가기 →
                  </Link>
                </div>
              </div>
              
              <div className="text-center text-xs text-muted-foreground">
                이미 계정이 있으신가요? 위에서 로그인하세요
              </div>
            </CardFooter>
          </form>
        </Card>

        {/* 하단 안내 */}
        <p className="text-center text-xs text-muted-foreground mt-8">
          로그인함으로써{' '}
          <Link href="/terms" className="underline hover:text-foreground">
            서비스 이용약관
          </Link>{' '}
          및{' '}
          <Link href="/privacy" className="underline hover:text-foreground">
            개인정보 처리방침
          </Link>
          에 동의합니다.
        </p>
      </div>
    </div>
  );
};

/**
 * 로그인 페이지 (Suspense 래퍼)
 */
const LoginPage = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
        <div className="w-full max-w-md text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    }>
      <LoginPageContent />
    </Suspense>
  );
};

export default LoginPage;

