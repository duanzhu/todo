import { CheckCheck } from "lucide-react";

import { CompletedFilterBar } from "@/components/task/completed-filter-bar";
import { TaskListPane } from "@/components/task/task-list-pane";
import type { EndedFilter, TaskVO } from "@/models/task";
import { TASK_TAB_META } from "@/lib/task-utils";

interface CompletedTabProps {
  tasks: TaskVO[];
  total: number;
  filters: EndedFilter;
  tagOptions: string[];
  selectedId: number | null;
  loading: boolean;
  error: boolean;
  actionsDisabled: boolean;
  onFiltersChange: (filters: EndedFilter) => void;
  onResetFilters: () => void;
  onSelect: (id: number | null) => void;
  onTogglePin: (task: TaskVO) => void;
  onToggleStatus: (task: TaskVO) => void;
}

export default function CompletedTab({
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
}: CompletedTabProps) {
  return (
    <TaskListPane
      title={TASK_TAB_META.ended.label}
      description={TASK_TAB_META.ended.description}
      icon={<CheckCheck className="size-4" />}
      iconClassName="bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300"
      count={total}
      controls={
        <CompletedFilterBar
          filters={filters}
          tagOptions={tagOptions}
          onFiltersChange={onFiltersChange}
          onReset={onResetFilters}
        />
      }
      groups={[{ key: "ended", tasks }]}
      loading={loading}
      error={error}
      selectedId={selectedId}
      onSelect={onSelect}
      onTogglePin={onTogglePin}
      onToggleStatus={onToggleStatus}
      actionsDisabled={actionsDisabled}
      emptyTitle="暂无结束任务"
      emptyDescription="调整筛选条件，或切换到其他维度查看任务。"
    />
  );
}
