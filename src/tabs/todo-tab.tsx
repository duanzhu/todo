import { ListTodo } from "lucide-react";

import { TaskFilterBar } from "@/components/task/task-filter-bar";
import { TaskListPane } from "@/components/task/task-list-pane";
import type { TaskVO, TodoFilter } from "@/models/task";
import { TASK_TAB_META } from "@/lib/task-utils";

interface TodoTabProps {
  tasks: TaskVO[];
  total: number;
  filters: TodoFilter;
  tagOptions: string[];
  selectedId: number | null;
  loading: boolean;
  error: boolean;
  actionsDisabled: boolean;
  onFiltersChange: (filters: TodoFilter) => void;
  onResetFilters: () => void;
  onSelect: (id: number | null) => void;
  onTogglePin: (task: TaskVO) => void;
  onToggleStatus: (task: TaskVO) => void;
}

export default function TodoTab({
  tasks,
  total,
  filters,
  tagOptions,
  selectedId,
  loading,
  error,
  actionsDisabled,
  onFiltersChange,
  onResetFilters,
  onSelect,
  onTogglePin,
  onToggleStatus,
}: TodoTabProps) {
  return (
    <TaskListPane
      title={TASK_TAB_META.todo.label}
      description={TASK_TAB_META.todo.description}
      icon={<ListTodo className="size-4" />}
      iconClassName="bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300"
      count={total}
      controls={
        <TaskFilterBar
          filters={filters}
          tagOptions={tagOptions}
          onFiltersChange={onFiltersChange}
          onReset={onResetFilters}
        />
      }
      groups={[{ key: "todo", tasks }]}
      loading={loading}
      error={error}
      selectedId={selectedId}
      onSelect={onSelect}
      onTogglePin={onTogglePin}
      onToggleStatus={onToggleStatus}
      actionsDisabled={actionsDisabled}
      emptyTitle="暂无待办任务"
      emptyDescription="调整筛选条件，或点击左侧「新增」创建一条任务。"
    />
  );
}
