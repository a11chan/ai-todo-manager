'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  AlertCircle, 
  Lightbulb, 
  Target,
  TrendingUp,
  Calendar,
  Clock,
  Zap,
  Award,
  ArrowRight,
  RefreshCw,
  AlertTriangle,
} from 'lucide-react';
import { toast } from 'sonner';
import type { TodoAnalysisResult, AnalysisPeriod } from '@/types/ai-analysis';

/**
 * AI 할 일 분석 컴포넌트 (개선된 UI)
 */
export const TodoAnalysis = () => {
  const [activeTab, setActiveTab] = useState<AnalysisPeriod>('today');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [todayAnalysis, setTodayAnalysis] = useState<TodoAnalysisResult | null>(null);
  const [weekAnalysis, setWeekAnalysis] = useState<TodoAnalysisResult | null>(null);

  /**
   * AI 분석 요청
   */
  const handleAnalyze = async (period: AnalysisPeriod) => {
    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/analyze-todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ period }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'AI 분석에 실패했습니다.');
      }

      // 분석 결과 저장
      if (period === 'today') {
        setTodayAnalysis(result.data);
      } else {
        setWeekAnalysis(result.data);
      }

      toast.success('AI 분석이 완료되었습니다! ✨');
    } catch (error) {
      console.error('AI 분석 오류:', error);
      const errorMessage = error instanceof Error ? error.message : 'AI 분석 중 오류가 발생했습니다.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsAnalyzing(false);
    }
  };

  /**
   * 완료율에서 숫자 추출 (summary에서 백분율 파싱)
   */
  const extractCompletionRate = (summary: string): number => {
    const match = summary.match(/(\d+(?:\.\d+)?)\s*%/);
    return match ? parseFloat(match[1]) : 0;
  };

  /**
   * 분석 결과 렌더링 (개선된 UI)
   */
  const renderAnalysis = (analysis: TodoAnalysisResult | null, period: AnalysisPeriod) => {
    // 오류 상태
    if (error) {
      return (
        <Alert variant="destructive" className="my-6">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between gap-4">
            <span>{error}</span>
            <Button
              onClick={() => handleAnalyze(period)}
              disabled={isAnalyzing}
              variant="outline"
              size="sm"
              className="gap-2 flex-shrink-0"
            >
              <RefreshCw className="h-4 w-4" />
              재시도
            </Button>
          </AlertDescription>
        </Alert>
      );
    }

    // 초기 상태 (분석 전)
    if (!analysis) {
      return (
        <div className="flex flex-col items-center justify-center py-16 px-4 space-y-6">
          <div className="relative">
            <div className="absolute inset-0 bg-accent/20 blur-3xl rounded-full"></div>
            <Sparkles className="relative h-16 w-16 text-accent animate-pulse" />
          </div>
          
          <div className="text-center space-y-2">
            <h3 className="text-xl font-semibold">
              {period === 'today' ? '오늘의 할 일' : '이번 주 할 일'} 분석
            </h3>
            <p className="text-muted-foreground max-w-md">
              AI가 당신의 할 일을 심층 분석하여<br />
              생산성 향상을 위한 맞춤 인사이트를 제공합니다
            </p>
          </div>

          <Button 
            onClick={() => handleAnalyze(period)} 
            disabled={isAnalyzing} 
            size="lg" 
            className="gap-2 px-8"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                AI 분석 중...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" />
                AI 요약 보기
              </>
            )}
          </Button>
        </div>
      );
    }

    const completionRate = extractCompletionRate(analysis.summary);
    const periodText = period === 'today' ? '오늘' : '이번 주';

    return (
      <div className="space-y-6 py-4">
        {/* 전체 요약 + 완료율 시각화 */}
        <Card className="border-accent/20 bg-gradient-to-br from-accent/5 to-transparent">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-accent" />
              <CardTitle className="text-lg">{periodText} 요약</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* 완료율 진행바 */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">완료율</span>
                <span className="text-2xl font-bold text-accent">{completionRate.toFixed(1)}%</span>
              </div>
              <Progress value={completionRate} className="h-3" />
            </div>

            {/* 요약 텍스트 */}
            <p className="text-foreground leading-relaxed">
              {analysis.summary}
            </p>

            {/* 기간 배지 */}
            <Badge variant="secondary" className="gap-1">
              <Calendar className="h-3 w-3" />
              {periodText} 분석
            </Badge>
          </CardContent>
        </Card>

        {/* 긴급 작업 */}
        {analysis.urgentTasks.length > 0 && (
          <Card className="border-destructive/30 bg-destructive/5">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                <CardTitle className="text-lg">긴급 작업</CardTitle>
                <Badge variant="destructive" className="ml-auto">
                  {analysis.urgentTasks.length}개
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {analysis.urgentTasks.map((task, index) => (
                  <li 
                    key={index} 
                    className="flex items-start gap-3 p-3 rounded-lg bg-background border border-destructive/20 hover:border-destructive/40 transition-colors"
                  >
                    <Target className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                    <span className="text-foreground font-medium flex-1">{task}</span>
                    <Badge variant="outline" className="text-destructive border-destructive/30 flex-shrink-0">
                      <Clock className="h-3 w-3 mr-1" />
                      긴급
                    </Badge>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* 인사이트 - 카드 그리드 */}
        {analysis.insights.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="h-5 w-5 text-primary" />
              <h3 className="font-semibold text-lg">💡 인사이트</h3>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {analysis.insights.map((insight, index) => (
                <Card 
                  key={index} 
                  className="border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors"
                >
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                        <Zap className="h-4 w-4 text-primary" />
                      </div>
                      <p className="text-sm text-foreground leading-relaxed flex-1">
                        {insight}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* 추천 사항 - 실행 가능 형태 */}
        {analysis.recommendations.length > 0 && (
          <Card className="border-success/30 bg-success/5">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-success" />
                <CardTitle className="text-lg">✨ 추천 사항</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {analysis.recommendations.map((recommendation, index) => (
                  <li 
                    key={index} 
                    className="flex items-start gap-3 p-4 rounded-lg bg-background border border-success/20 hover:border-success/40 transition-all group"
                  >
                    <div className="h-8 w-8 rounded-full bg-success/20 flex items-center justify-center flex-shrink-0">
                      <ArrowRight className="h-4 w-4 text-success group-hover:translate-x-1 transition-transform" />
                    </div>
                    <span className="text-foreground leading-relaxed flex-1">{recommendation}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* 하단 액션 버튼 */}
        <div className="flex items-center justify-center gap-3 pt-4">
          <Button
            onClick={() => handleAnalyze(period)}
            disabled={isAnalyzing}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                분석 중...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                다시 분석
              </>
            )}
          </Button>
        </div>
      </div>
    );
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-accent" />
          AI 요약 및 분석
        </CardTitle>
        <CardDescription>AI가 당신의 할 일을 분석하고 유용한 인사이트를 제공합니다.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as AnalysisPeriod)}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="today">오늘의 요약</TabsTrigger>
            <TabsTrigger value="week">이번 주 요약</TabsTrigger>
          </TabsList>

          <TabsContent value="today" className="mt-6">
            {renderAnalysis(todayAnalysis, 'today')}
          </TabsContent>

          <TabsContent value="week" className="mt-6">
            {renderAnalysis(weekAnalysis, 'week')}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
