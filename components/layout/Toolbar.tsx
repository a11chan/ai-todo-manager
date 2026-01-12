'use client';

import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Search, X } from 'lucide-react';
import { TodoPriority, TodoCategory } from '@/types/todo';

/**
 * 툴바 컴포넌트 Props
 */
interface ToolbarProps {
  /** 검색어 */
  searchQuery: string;
  /** 검색어 변경 핸들러 */
  onSearchChange: (query: string) => void;
  /** 선택된 상태 필터 */
  statusFilter: 'all' | 'active' | 'completed' | 'overdue';
  /** 상태 필터 변경 핸들러 */
  onStatusFilterChange: (status: 'all' | 'active' | 'completed' | 'overdue') => void;
  /** 선택된 우선순위 필터 */
  priorityFilter: TodoPriority | 'all';
  /** 우선순위 필터 변경 핸들러 */
  onPriorityFilterChange: (priority: TodoPriority | 'all') => void;
  /** 선택된 카테고리 필터 */
  categoryFilter: TodoCategory[];
  /** 카테고리 필터 변경 핸들러 */
  onCategoryFilterChange: (categories: TodoCategory[]) => void;
  /** 정렬 기준 */
  sortBy: 'priority' | 'dueDate' | 'createdDate';
  /** 정렬 기준 변경 핸들러 */
  onSortByChange: (sortBy: 'priority' | 'dueDate' | 'createdDate') => void;
}

/**
 * 검색, 필터, 정렬 툴바 컴포넌트
 */
export const Toolbar = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  sortBy,
  onSortByChange,
}: ToolbarProps) => {
  /**
   * 카테고리 목록
   */
  const availableCategories: TodoCategory[] = ['업무', '개인', '건강', '학습', '기타'];

  /**
   * 카테고리 토글
   */
  const toggleCategory = (category: TodoCategory) => {
    if (categoryFilter.includes(category)) {
      onCategoryFilterChange(categoryFilter.filter((c) => c !== category));
    } else {
      onCategoryFilterChange([...categoryFilter, category]);
    }
  };

  /**
   * 활성 필터 개수
   */
  const activeFiltersCount = () => {
    let count = 0;
    if (statusFilter !== 'all') count++;
    if (priorityFilter !== 'all') count++;
    if (categoryFilter.length > 0) count++;
    return count;
  };

  return (
    <div className="space-y-4 p-4 border-b bg-muted/30">
      {/* 검색 및 정렬 */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* 검색 입력창 */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="할 일 검색..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 pr-9"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 정렬 기준 */}
        <Select value={sortBy} onValueChange={(value) => onSortByChange(value as any)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="정렬 기준" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="priority">우선순위순</SelectItem>
            <SelectItem value="dueDate">마감일순</SelectItem>
            <SelectItem value="createdDate">생성일순</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 필터 */}
      <div className="flex flex-wrap gap-2">
        <span className="text-sm font-medium text-muted-foreground flex items-center">
          필터 {activeFiltersCount() > 0 && `(${activeFiltersCount()})`}:
        </span>

        {/* 상태 필터 */}
        <Select
          value={statusFilter}
          onValueChange={(value) => onStatusFilterChange(value as any)}
        >
          <SelectTrigger className="w-[130px] h-8">
            <SelectValue placeholder="상태" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체</SelectItem>
            <SelectItem value="active">진행 중</SelectItem>
            <SelectItem value="completed">완료</SelectItem>
            <SelectItem value="overdue">지연</SelectItem>
          </SelectContent>
        </Select>

        {/* 우선순위 필터 */}
        <Select
          value={priorityFilter}
          onValueChange={(value) => onPriorityFilterChange(value as any)}
        >
          <SelectTrigger className="w-[130px] h-8">
            <SelectValue placeholder="우선순위" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체</SelectItem>
            <SelectItem value="high">높음</SelectItem>
            <SelectItem value="medium">보통</SelectItem>
            <SelectItem value="low">낮음</SelectItem>
          </SelectContent>
        </Select>

        {/* 카테고리 필터 */}
        <div className="flex flex-wrap gap-2">
          {availableCategories.map((category) => (
            <Badge
              key={category}
              variant={categoryFilter.includes(category) ? 'default' : 'outline'}
              className="cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => toggleCategory(category)}
            >
              {category}
              {categoryFilter.includes(category) && (
                <X className="ml-1 h-3 w-3" />
              )}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
};

