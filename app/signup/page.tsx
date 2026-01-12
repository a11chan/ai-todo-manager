'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { CheckCircle2, AlertCircle, Loader2, Mail } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

/**
 * 회원가입 페이지 컴포넌트 (실제 내용)
 */
const SignupPageContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showEmailConfirmation, setShowEmailConfirmation] = useState(false);

  /**
   * 폼 유효성 검사
   */
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // 사용자 이름 검증
    if (!name.trim()) {
      newErrors.name = '이름을 입력해주세요.';
    } else if (name.trim().length < 2) {
      newErrors.name = '이름은 최소 2자 이상이어야 합니다.';
    } else if (name.trim().length > 20) {
      newErrors.name = '이름은 20자 이내로 입력해주세요.';
    } else if (!/^[가-힣a-zA-Z\s]+$/.test(name.trim())) {
      newErrors.name = '이름은 한글 또는 영문만 입력 가능합니다.';
    }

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
    } else if (!/(?=.*[a-zA-Z])(?=.*[0-9])/.test(password)) {
      newErrors.password = '비밀번호는 영문과 숫자를 포함해야 합니다.';
    }

    // 비밀번호 확인 검증
    if (!passwordConfirm) {
      newErrors.passwordConfirm = '비밀번호 확인을 입력해주세요.';
    } else if (password !== passwordConfirm) {
      newErrors.passwordConfirm = '비밀번호가 일치하지 않습니다.';
    }

    // 약관 동의 검증
    if (!agreeTerms) {
      newErrors.agreeTerms = '서비스 이용약관에 동의해주세요.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Supabase 에러 메시지를 사용자 친화적인 한글로 변환
   */
  const getErrorMessage = (error: any): string => {
    const message = error?.message || '';

    // Supabase 에러 메시지 매핑
    if (message.includes('User already registered')) {
      return '이미 가입된 이메일입니다.';
    }
    if (message.includes('Invalid email')) {
      return '유효하지 않은 이메일 형식입니다.';
    }
    if (message.includes('Password should be at least')) {
      return '비밀번호는 최소 6자 이상이어야 합니다.';
    }
    if (message.includes('Email rate limit exceeded')) {
      return '너무 많은 요청이 발생했습니다. 잠시 후 다시 시도해주세요.';
    }
    if (message.includes('Invalid login credentials')) {
      return '이메일 또는 비밀번호가 올바르지 않습니다.';
    }

    // 기본 에러 메시지
    return '회원가입 중 오류가 발생했습니다. 다시 시도해주세요.';
  };

  /**
   * 회원가입 제출 핸들러
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setShowEmailConfirmation(false);

    // 유효성 검사
    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      const supabase = createClient();

      // Supabase Auth 회원가입
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            name: name.trim(),
          },
          // 이메일 확인 후 리다이렉트할 URL (선택사항)
          emailRedirectTo: `${window.location.origin}/login?verified=true`,
        },
      });

      if (signUpError) {
        throw signUpError;
      }

      // 회원가입 성공
      if (data.user) {
        // 이메일 확인이 필요한 경우
        if (data.user.identities && data.user.identities.length === 0) {
          // 이미 가입된 이메일 (확인 대기 중)
          setError('이미 가입된 이메일입니다. 이메일 확인을 완료해주세요.');
        } else if (!data.session) {
          // 이메일 확인 필요
          setShowEmailConfirmation(true);
        } else {
          // 이메일 확인 불필요 (자동 로그인됨)
          const redirectTo = searchParams.get('redirectTo') || '/';
          router.push(redirectTo);
        }
      }
    } catch (err) {
      console.error('회원가입 오류:', err);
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

        {/* 이메일 확인 안내 카드 */}
        {showEmailConfirmation ? (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-center mb-4">
                <div className="rounded-full bg-success/10 p-4">
                  <Mail className="h-8 w-8 text-success" />
                </div>
              </div>
              <CardTitle className="text-center">이메일을 확인해주세요</CardTitle>
              <CardDescription className="text-center">
                회원가입이 거의 완료되었습니다!
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>{email}</strong>로 확인 이메일을 보냈습니다.
                  <br />
                  이메일의 링크를 클릭하여 가입을 완료해주세요.
                </AlertDescription>
              </Alert>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>• 이메일이 도착하지 않았나요? 스팸 폴더를 확인해주세요.</p>
                <p>• 확인 후 로그인 페이지에서 로그인할 수 있습니다.</p>
              </div>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                onClick={() => router.push('/login')}
              >
                로그인 페이지로 이동
              </Button>
            </CardFooter>
          </Card>
        ) : (
          /* 회원가입 카드 */
          <Card>
          <CardHeader>
            <CardTitle>회원가입</CardTitle>
            <CardDescription>
              새로운 계정을 만들어 서비스를 시작하세요.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {/* 전역 오류 메시지 */}
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* 사용자 이름 입력 */}
              <div className="space-y-2">
                <Label htmlFor="name">
                  이름 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="홍길동"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  disabled={isLoading}
                  className={errors.name ? 'border-destructive' : ''}
                  autoComplete="name"
                  autoFocus
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name}</p>
                )}
              </div>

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
                  placeholder="영문, 숫자 포함 6자 이상"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  disabled={isLoading}
                  className={errors.password ? 'border-destructive' : ''}
                  autoComplete="new-password"
                />
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password}</p>
                )}
              </div>

              {/* 비밀번호 확인 입력 */}
              <div className="space-y-2">
                <Label htmlFor="passwordConfirm">
                  비밀번호 확인 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="passwordConfirm"
                  type="password"
                  placeholder="비밀번호를 다시 입력하세요"
                  value={passwordConfirm}
                  onChange={(e) => {
                    setPasswordConfirm(e.target.value);
                    setErrors((prev) => ({ ...prev, passwordConfirm: '' }));
                  }}
                  disabled={isLoading}
                  className={errors.passwordConfirm ? 'border-destructive' : ''}
                  autoComplete="new-password"
                />
                {errors.passwordConfirm && (
                  <p className="text-sm text-destructive">{errors.passwordConfirm}</p>
                )}
              </div>

              {/* 약관 동의 */}
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <Checkbox
                    id="agreeTerms"
                    checked={agreeTerms}
                    onCheckedChange={(checked) => {
                      setAgreeTerms(checked as boolean);
                      setErrors((prev) => ({ ...prev, agreeTerms: '' }));
                    }}
                    disabled={isLoading}
                    className={errors.agreeTerms ? 'border-destructive' : ''}
                  />
                  <Label
                    htmlFor="agreeTerms"
                    className="text-sm font-normal cursor-pointer leading-relaxed"
                  >
                    <Link href="/terms" className="text-primary hover:underline" target="_blank">
                      서비스 이용약관
                    </Link>{' '}
                    및{' '}
                    <Link href="/privacy" className="text-primary hover:underline" target="_blank">
                      개인정보 처리방침
                    </Link>
                    에 동의합니다. <span className="text-destructive">*</span>
                  </Label>
                </div>
                {errors.agreeTerms && (
                  <p className="text-sm text-destructive">{errors.agreeTerms}</p>
                )}
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-4">
              {/* 회원가입 버튼 */}
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    가입 중...
                  </>
                ) : (
                  '회원가입'
                )}
              </Button>

              {/* 로그인 링크 */}
              <div className="text-center text-sm text-muted-foreground">
                이미 계정이 있으신가요?{' '}
                <Link
                  href="/login"
                  className="text-primary font-medium hover:underline"
                  tabIndex={isLoading ? -1 : 0}
                >
                  로그인
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>
        )}
      </div>
    </div>
  );
};

/**
 * 회원가입 페이지 (Suspense 래퍼)
 */
const SignupPage = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
        <div className="w-full max-w-md text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    }>
      <SignupPageContent />
    </Suspense>
  );
};

export default SignupPage;

