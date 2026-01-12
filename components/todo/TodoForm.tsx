'use client';

import { useState, useEffect } from 'react';
import { Todo, TodoPriority, TodoCategory, CreateTodoInput } from '@/types/todo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toDatetimeLocal, fromDatetimeLocal, isPast } from '@/lib/utils/date';
import { Badge } from '@/components/ui/badge';
import { X, Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

/**
 * 할 일 폼 컴포넌트 Props
 */
interface TodoFormProps {
  /** 수정할 할 일 (수정 모드인 경우) */
  initialTodo?: Todo | null;
  /** 제출 핸들러 */
  onSubmit: (data: CreateTodoInput) => void | Promise<void>;
  /** 취소 핸들러 */
  onCancel?: () => void;
  /** 제출 중 상태 */
  isSubmitting?: boolean;
}

/**
 * 할 일 추가/편집 폼 컴포넌트
 */
export const TodoForm = ({
  initialTodo = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
}: TodoFormProps) => {
  // useState lazy initialization - initialTodo에서 직접 초기값 설정
  const [title, setTitle] = useState(() => initialTodo?.title || '');
  const [description, setDescription] = useState(() => initialTodo?.description || '');
  const [dueDate, setDueDate] = useState(() => 
    initialTodo?.due_date ? toDatetimeLocal(initialTodo.due_date) : ''
  );
  const [priority, setPriority] = useState<TodoPriority>(() => 
    initialTodo?.priority || 'medium'
  );
  const [selectedCategories, setSelectedCategories] = useState<TodoCategory[]>(() => 
    initialTodo?.category || []
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // AI 입력 모드 (id가 없으면 신규 작성 모드)
  const [showAiInput, setShowAiInput] = useState(() => !initialTodo || !initialTodo.id);
  const [aiInput, setAiInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  // initialTodo가 변경될 때 폼 데이터 업데이트
  useEffect(() => {
    if (initialTodo) {
      setTitle(initialTodo.title || '');
      setDescription(initialTodo.description || '');
      setDueDate(initialTodo.due_date ? toDatetimeLocal(initialTodo.due_date) : '');
      setPriority(initialTodo.priority || 'medium');
      setSelectedCategories(initialTodo.category || []);
      setShowAiInput(!initialTodo.id);
    } else {
      setTitle('');
      setDescription('');
      setDueDate('');
      setPriority('medium');
      setSelectedCategories([]);
      setShowAiInput(true);
    }
  }, [initialTodo]);

  /**
   * 카테고리 목록
   */
  const availableCategories: TodoCategory[] = ['업무', '개인', '건강', '학습', '기타'];

  /**
   * 카테고리 토글
   */
  const toggleCategory = (category: TodoCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  /**
   * 폼 유효성 검사
   */
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = '제목을 입력해주세요.';
    }

    if (title.length > 100) {
      newErrors.title = '제목은 100자 이내로 입력해주세요.';
    }

    if (description.length > 500) {
      newErrors.description = '설명은 500자 이내로 입력해주세요.';
    }

    if (dueDate) {
      const dueDateObj = new Date(dueDate);
      if (isNaN(dueDateObj.getTime())) {
        newErrors.dueDate = '유효한 날짜를 입력해주세요.';
      } else {
        // 과거 날짜 체크
        const isoDate = fromDatetimeLocal(dueDate);
        if (isPast(isoDate)) {
          newErrors.dueDate = '⚠️ 과거 날짜는 선택할 수 없습니다. 현재 시간 이후로 선택해주세요.';
        }
      }
    }

    if (selectedCategories.length === 0) {
      newErrors.category = '최소 1개의 카테고리를 선택해주세요.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * 폼 제출 핸들러
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    const formData: CreateTodoInput = {
      title: title.trim(),
      description: description.trim() || undefined,
      // datetime-local 값을 ISO 문자열로 변환
      due_date: dueDate ? fromDatetimeLocal(dueDate) : undefined,
      priority,
      category: selectedCategories,
    };

    try {
      await onSubmit(formData);
      // 성공 시 폼 초기화
      if (!initialTodo) {
        resetForm();
      }
    } catch (error) {
      console.error('할 일 저장 오류:', error);
    }
  };

  /**
   * AI로 할 일 생성
   */
  const handleGenerateWithAi = async () => {
    if (!aiInput.trim()) {
      toast.error('할 일 내용을 입력해주세요.');
      return;
    }

    setIsGenerating(true);
    setErrors({});

    try {
      const response = await fetch('/api/ai/generate-todo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: aiInput }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'AI 생성에 실패했습니다.');
      }

      // AI가 생성한 데이터로 폼 채우기
      const { data } = result;
      setTitle(data.title);
      setDescription(data.description || '');
      
      // ISO 문자열을 datetime-local 형식으로 변환
      if (data.due_date) {
        setDueDate(toDatetimeLocal(data.due_date));
      }
      
      setPriority(data.priority);
      setSelectedCategories(data.category);

      // AI 입력 모드 종료
      setShowAiInput(false);
      toast.success('AI가 할 일을 생성했습니다! 내용을 확인하고 수정하세요.');
    } catch (error) {
      console.error('AI 생성 오류:', error);
      toast.error(error instanceof Error ? error.message : 'AI 생성 중 오류가 발생했습니다.');
    } finally {
      setIsGenerating(false);
    }
  };

  /**
   * 폼 초기화
   */
  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDueDate('');
    setPriority('medium');
    setSelectedCategories([]);
    setErrors({});
    setAiInput('');
    setShowAiInput(!initialTodo);
  };

  /**
   * 취소 핸들러
   */
  const handleCancel = () => {
    resetForm();
    onCancel?.();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* AI 입력 모드 (새 할 일 추가 시에만 표시) */}
      {!initialTodo && showAiInput && (
        <div className="space-y-4 p-4 border-2 border-primary/20 rounded-lg bg-primary/5">
          <div className="flex items-center gap-2 text-primary">
            <Sparkles className="h-5 w-5" />
            <h3 className="font-semibold">AI로 할 일 생성하기</h3>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="aiInput">자연어로 할 일 입력</Label>
            <Textarea
              id="aiInput"
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              placeholder="예: 내일 오후 3시까지 중요한 팀 회의 준비하기"
              rows={3}
              disabled={isGenerating}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground">
              💡 날짜, 시간, 우선순위를 자연스럽게 입력하면 AI가 자동으로 분석합니다.
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              onClick={handleGenerateWithAi}
              disabled={isGenerating || !aiInput.trim()}
              className="flex-1"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  생성 중...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  AI로 생성
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowAiInput(false)}
              disabled={isGenerating}
            >
              직접 입력
            </Button>
          </div>
        </div>
      )}

      {/* 직접 입력 모드로 전환 버튼 */}
      {!initialTodo && !showAiInput && (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowAiInput(true)}
            className="text-primary"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            AI로 생성하기
          </Button>
        </div>
      )}

      {/* 제목 */}
      <div className="space-y-2">
        <Label htmlFor="title" className="required">
          제목 <span className="text-destructive">*</span>
        </Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="할 일 제목을 입력하세요"
          disabled={isSubmitting}
          className={errors.title ? 'border-destructive' : ''}
        />
        {errors.title && (
          <p className="text-sm text-destructive">{errors.title}</p>
        )}
      </div>

      {/* 설명 */}
      <div className="space-y-2">
        <Label htmlFor="description">상세 설명</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="할 일에 대한 상세 설명을 입력하세요 (선택)"
          rows={4}
          disabled={isSubmitting}
          className={errors.description ? 'border-destructive' : ''}
        />
        <p className="text-sm text-muted-foreground">
          {description.length}/500자
        </p>
        {errors.description && (
          <p className="text-sm text-destructive">{errors.description}</p>
        )}
      </div>

      {/* 마감일 */}
      <div className="space-y-2">
        <Label htmlFor="dueDate">마감일</Label>
        <Input
          id="dueDate"
          type="datetime-local"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          disabled={isSubmitting}
          className={errors.dueDate ? 'border-destructive' : ''}
        />
        {errors.dueDate && (
          <p className="text-sm text-destructive">{errors.dueDate}</p>
        )}
      </div>

      {/* 우선순위 */}
      <div className="space-y-2">
        <Label htmlFor="priority">우선순위</Label>
        <Select
          value={priority}
          onValueChange={(value) => setPriority(value as TodoPriority)}
          disabled={isSubmitting}
        >
          <SelectTrigger id="priority">
            <SelectValue placeholder="우선순위 선택" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="high">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-destructive" />
                높음
              </span>
            </SelectItem>
            <SelectItem value="medium">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-warning" />
                보통
              </span>
            </SelectItem>
            <SelectItem value="low">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-primary" />
                낮음
              </span>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 카테고리 */}
      <div className="space-y-2">
        <Label>
          카테고리 <span className="text-destructive">*</span>
        </Label>
        <div className="flex flex-wrap gap-2">
          {availableCategories.map((category) => (
            <Badge
              key={category}
              variant={selectedCategories.includes(category) ? 'default' : 'outline'}
              className="cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => !isSubmitting && toggleCategory(category)}
            >
              {category}
              {selectedCategories.includes(category) && (
                <X className="ml-1 h-3 w-3" />
              )}
            </Badge>
          ))}
        </div>
        {errors.category && (
          <p className="text-sm text-destructive">{errors.category}</p>
        )}
      </div>

      {/* 버튼 */}
      <div className="flex gap-2 justify-end pt-4">
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={isSubmitting}
          >
            취소
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? '저장 중...'
            : initialTodo && initialTodo.id
            ? '수정하기'
            : '추가하기'}
        </Button>
      </div>
    </form>
  );
};

