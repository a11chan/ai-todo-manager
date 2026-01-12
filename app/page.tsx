'use client';

import { useState, useEffect, useCallback } from 'react';
import { Header } from '@/components/layout/Header';
import { Toolbar } from '@/components/layout/Toolbar';
import { TodoForm } from '@/components/todo/TodoForm';
import { TodoList } from '@/components/todo/TodoList';
import { TodoAnalysis } from '@/components/analysis';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Plus, Sparkles, Loader2 } from 'lucide-react';
import { Todo, TodoPriority, TodoCategory, CreateTodoInput } from '@/types/todo';
import { useAuth } from '@/components/providers/AuthProvider';
import { toast } from 'sonner';
import { toDatetimeLocal } from '@/lib/utils/date';
import {
  fetchTodos,
  createTodo as createTodoAPI,
  updateTodo as updateTodoAPI,
  toggleTodoComplete as toggleTodoCompleteAPI,
  deleteTodo as deleteTodoAPI,
} from '@/lib/api/todos';

/**
 * 메인 페이지 컴포넌트
 * - 할 일 관리 메인 화면
 * - Supabase를 사용한 실시간 CRUD 기능
 */
const HomePage = () => {
  const { user, loading: authLoading } = useAuth();

  // 할 일 데이터
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // UI 상태
  const [isFormDialogOpen, setIsFormDialogOpen] = useState(false);
  const [isAIDialogOpen, setIsAIDialogOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // AI 생성 상태
  const [aiInput, setAiInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAIForm, setShowAIForm] = useState(false);
  const [aiGeneratedData, setAiGeneratedData] = useState<CreateTodoInput | null>(null);

  // 필터 및 검색 상태
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed' | 'overdue'>('all');
  const [priorityFilter, setPriorityFilter] = useState<TodoPriority | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<TodoCategory[]>([]);
  const [sortBy, setSortBy] = useState<'priority' | 'dueDate' | 'createdDate'>('priority');

  /**
   * 할 일 목록 조회
   */
  const loadTodos = useCallback(async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      const data = await fetchTodos();
      setTodos(data);
    } catch (error) {
      console.error('할 일 조회 오류:', error);
      toast.error(
        error instanceof Error ? error.message : '할 일을 불러오는 데 실패했습니다.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  /**
   * 초기 데이터 로드
   */
  useEffect(() => {
    if (!authLoading && user) {
      loadTodos();
    }
  }, [authLoading, user, loadTodos]);

  /**
   * 할 일 추가 핸들러
   */
  const handleCreateTodo = async (data: CreateTodoInput) => {
    try {
      setIsSubmitting(true);

      const newTodo = await createTodoAPI(data);
      
      // 목록 갱신
      setTodos((prev) => [newTodo, ...prev]);
      setIsFormDialogOpen(false);
      
      toast.success('할 일이 추가되었습니다.');
    } catch (error) {
      console.error('할 일 생성 오류:', error);
      toast.error(
        error instanceof Error ? error.message : '할 일을 추가하는 데 실패했습니다.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * 할 일 수정 핸들러
   */
  const handleUpdateTodo = async (data: CreateTodoInput) => {
    if (!editingTodo) return;

    try {
      setIsSubmitting(true);

      const updatedTodo = await updateTodoAPI(editingTodo.id, data);

      // 목록 갱신
      setTodos((prev) =>
        prev.map((todo) => (todo.id === updatedTodo.id ? updatedTodo : todo))
      );

      setIsFormDialogOpen(false);
      setEditingTodo(null);
      
      toast.success('할 일이 수정되었습니다.');
    } catch (error) {
      console.error('할 일 수정 오류:', error);
      toast.error(
        error instanceof Error ? error.message : '할 일을 수정하는 데 실패했습니다.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * 완료 상태 토글 핸들러
   */
  const handleToggleComplete = async (id: string, completed: boolean) => {
    try {
      const updatedTodo = await toggleTodoCompleteAPI(id, completed);

      // 목록 갱신
      setTodos((prev) =>
        prev.map((todo) => (todo.id === updatedTodo.id ? updatedTodo : todo))
      );

      toast.success(completed ? '할 일을 완료했습니다.' : '할 일을 미완료로 변경했습니다.');
    } catch (error) {
      console.error('완료 상태 업데이트 오류:', error);
      toast.error(
        error instanceof Error ? error.message : '완료 상태를 변경하는 데 실패했습니다.'
      );
    }
  };

  /**
   * 할 일 삭제 핸들러
   */
  const handleDeleteTodo = async (id: string) => {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    try {
      await deleteTodoAPI(id);

      // 목록에서 제거
      setTodos((prev) => prev.filter((todo) => todo.id !== id));
      
      toast.success('할 일이 삭제되었습니다.');
    } catch (error) {
      console.error('할 일 삭제 오류:', error);
      toast.error(
        error instanceof Error ? error.message : '할 일을 삭제하는 데 실패했습니다.'
      );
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

      // AI가 생성한 데이터 저장
      setAiGeneratedData(result.data);
      setShowAIForm(true);
      toast.success('AI가 할 일을 생성했습니다! 내용을 확인하고 수정하세요.');
    } catch (error) {
      console.error('AI 생성 오류:', error);
      toast.error(error instanceof Error ? error.message : 'AI 생성 중 오류가 발생했습니다.');
    } finally {
      setIsGenerating(false);
    }
  };

  /**
   * AI 다이얼로그 닫기
   */
  const handleAIDialogClose = () => {
    setIsAIDialogOpen(false);
    setAiInput('');
    setShowAIForm(false);
    setAiGeneratedData(null);
    setIsGenerating(false);
  };

  /**
   * AI 생성 후 할 일 저장
   */
  const handleSaveAIGeneratedTodo = async (data: CreateTodoInput) => {
    await handleCreateTodo(data);
    handleAIDialogClose();
  };

  /**
   * 수정 모드 열기
   */
  const handleEditClick = (todo: Todo) => {
    setEditingTodo(todo);
    setIsFormDialogOpen(true);
  };

  /**
   * 폼 다이얼로그 닫기
   */
  const handleFormDialogClose = () => {
    setIsFormDialogOpen(false);
    setEditingTodo(null);
  };

  /**
   * 할 일 필터링 및 정렬
   */
  const getFilteredAndSortedTodos = (): Todo[] => {
    let filtered = [...todos];

    // 검색
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (todo) =>
          todo.title.toLowerCase().includes(query) ||
          todo.description?.toLowerCase().includes(query)
      );
    }

    // 상태 필터
    if (statusFilter !== 'all') {
      const now = new Date();
      filtered = filtered.filter((todo) => {
        switch (statusFilter) {
          case 'active':
            return !todo.completed && (!todo.due_date || new Date(todo.due_date) >= now);
          case 'completed':
            return todo.completed;
          case 'overdue':
            return !todo.completed && todo.due_date && new Date(todo.due_date) < now;
          default:
            return true;
        }
      });
    }

    // 우선순위 필터
    if (priorityFilter !== 'all') {
      filtered = filtered.filter((todo) => todo.priority === priorityFilter);
    }

    // 카테고리 필터
    if (categoryFilter.length > 0) {
      filtered = filtered.filter((todo) =>
        todo.category.some((cat) => categoryFilter.includes(cat))
      );
    }

    // 정렬
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'priority': {
          const priorityOrder = { high: 0, medium: 1, low: 2 };
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        case 'dueDate': {
          if (!a.due_date && !b.due_date) return 0;
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
        }
        case 'createdDate':
          return new Date(b.created_date).getTime() - new Date(a.created_date).getTime();
        default:
          return 0;
      }
    });

    return filtered;
  };

  const filteredTodos = getFilteredAndSortedTodos();

  return (
    <div className="min-h-screen bg-background">
      {/* 헤더 */}
      <Header />

      {/* 툴바 */}
      <Toolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        priorityFilter={priorityFilter}
        onPriorityFilterChange={setPriorityFilter}
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        sortBy={sortBy}
        onSortByChange={setSortBy}
      />

      {/* 메인 영역 */}
      <main className="container mx-auto p-4 space-y-6">
        {/* AI 요약 및 분석 */}
        <TodoAnalysis />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 좌측: 액션 버튼 */}
          <div className="lg:col-span-1 space-y-4">
            <div className="sticky top-20 space-y-3">
              {/* 일반 할 일 추가 */}
              <Dialog open={isFormDialogOpen} onOpenChange={setIsFormDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    className="w-full h-12"
                    size="lg"
                    onClick={() => setEditingTodo(null)}
                  >
                    <Plus className="mr-2 h-5 w-5" />
                    새 할 일 추가
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>
                      {editingTodo ? '할 일 수정' : '새 할 일 추가'}
                    </DialogTitle>
                  </DialogHeader>
                  <TodoForm
                    initialTodo={editingTodo}
                    onSubmit={editingTodo ? handleUpdateTodo : handleCreateTodo}
                    onCancel={handleFormDialogClose}
                    isSubmitting={isSubmitting}
                  />
                </DialogContent>
              </Dialog>

              {/* AI 할 일 생성 */}
              <Dialog open={isAIDialogOpen} onOpenChange={(open) => {
                setIsAIDialogOpen(open);
                if (!open) handleAIDialogClose();
              }}>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full h-12 border-accent text-accent hover:bg-accent hover:text-accent-foreground"
                    size="lg"
                  >
                    <Sparkles className="mr-2 h-5 w-5" />
                    AI로 생성하기
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-primary" />
                      AI 할 일 생성
                    </DialogTitle>
                  </DialogHeader>
                  
                  {!showAIForm ? (
                    // AI 입력 화면
                    <div className="space-y-4 py-4">
                      <div className="p-4 border-2 border-primary/20 rounded-lg bg-primary/5">
                        <p className="text-sm text-muted-foreground mb-2">
                          💡 자연어로 할 일을 입력하면 AI가 자동으로 구조화된 할 일을 생성합니다.
                        </p>
                        <p className="text-xs text-muted-foreground">
                          예: &quot;내일 오후 3시까지 중요한 팀 회의 준비하기&quot;
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="aiInput">할 일 내용</Label>
                        <Textarea
                          id="aiInput"
                          value={aiInput}
                          onChange={(e) => setAiInput(e.target.value)}
                          placeholder="예: 내일 오후 3시까지 중요한 팀 회의 준비하기"
                          rows={5}
                          disabled={isGenerating}
                          className="resize-none"
                        />
                        <p className="text-xs text-muted-foreground">
                          날짜, 시간, 우선순위를 자연스럽게 입력하면 AI가 자동으로 분석합니다.
                        </p>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <Button
                          type="button"
                          onClick={handleGenerateWithAi}
                          disabled={isGenerating || !aiInput.trim()}
                          className="flex-1"
                          size="lg"
                        >
                          {isGenerating ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              AI 생성 중...
                            </>
                          ) : (
                            <>
                              <Sparkles className="mr-2 h-4 w-4" />
                              AI로 할 일 생성
                            </>
                          )}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleAIDialogClose}
                          disabled={isGenerating}
                        >
                          취소
                        </Button>
                      </div>
                    </div>
                  ) : (
                    // AI 생성 후 폼 수정 화면
                    <div className="py-4">
                      <div className="mb-4 p-3 bg-success/10 border border-success/20 rounded-lg">
                        <p className="text-sm text-success-foreground">
                          ✨ AI가 할 일을 생성했습니다! 내용을 확인하고 필요시 수정하세요.
                        </p>
                      </div>
                      <TodoForm
                        initialTodo={aiGeneratedData ? {
                          id: '',
                          user_id: '',
                          title: aiGeneratedData.title,
                          description: aiGeneratedData.description,
                          created_date: new Date().toISOString(),
                          due_date: aiGeneratedData.due_date,
                          priority: aiGeneratedData.priority,
                          category: aiGeneratedData.category,
                          completed: false,
                        } as Todo : null}
                        onSubmit={handleSaveAIGeneratedTodo}
                        onCancel={handleAIDialogClose}
                        isSubmitting={isSubmitting}
                      />
                    </div>
                  )}
                </DialogContent>
              </Dialog>

              {/* 통계 카드 */}
              <div className="p-4 border rounded-lg bg-card space-y-2">
                <h3 className="font-semibold text-sm text-muted-foreground">통계</h3>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span>전체</span>
                    <span className="font-semibold">{todos.length}개</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>진행 중</span>
                    <span className="font-semibold text-primary">
                      {todos.filter((t) => !t.completed).length}개
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>완료</span>
                    <span className="font-semibold text-success">
                      {todos.filter((t) => t.completed).length}개
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 우측: 할 일 목록 */}
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">
                  할 일 목록
                </h2>
                <p className="text-sm text-muted-foreground">
                  {filteredTodos.length}개의 할 일
                </p>
              </div>
            </div>

            <TodoList
              todos={filteredTodos}
              isLoading={isLoading}
              onToggleComplete={handleToggleComplete}
              onEdit={handleEditClick}
              onDelete={handleDeleteTodo}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default HomePage;
