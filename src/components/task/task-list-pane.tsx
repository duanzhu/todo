import { type ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "cn";

import { TaskCard } from "@/components/task/task-card";
import { ItemGroup } from "@/components/ui/item";
import type { TaskVO } from "@/models/task";

export interface TaskGroup {
  key: string;
  title?: string;
  tasks: TaskVO[];
}

interface TaskListPaneProps {
  title: string;
  description: string;
  icon: ReactNode;
  iconClassName: string;
  count: number;
  controls?: ReactNode;
  groups: TaskGroup[];
  loading: boolean;
  error: boolean;
  selectedId: number | null;
  onSelect: (id: number | null) => void;
  onTogglePin: (task: TaskVO) => void;
  onToggleStatus: (task: TaskVO) => void;
  actionsDisabled: boolean;
  emptyTitle: string;
  emptyDescription: string;
}

export function TaskListPane({
  title,
  description,
  icon,
  iconClassName,
  count,
  controls,
  groups,
  loading,
  error,
  selectedId,
  onSelect,
  onTogglePin,
  onToggleStatus,
  actionsDisabled,
  emptyTitle,
  emptyDescription,
}: TaskListPaneProps) {
  const visibleGroups = groups.filter((group) => group.tasks.length > 0);
  const listCount = groups.reduce(
    (total, group) => total + group.tasks.length,
    0,
  );

  return (
    <section className="flex h-full min-h-0 w-full flex-col">
      <header className="flex shrink-0 items-center justify-between gap-3 border-b bg-background px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-lg",
              iconClassName,
            )}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold">{title}</h1>
            <p className="truncate text-[11px] text-muted-foreground">
              {description}
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-muted px-2 py-1 text-[11px] font-medium text-muted-foreground tabular-nums">
          {count} 项
        </span>
      </header>

      {controls && <div className="shrink-0 px-3 pt-3">{controls}</div>}

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {loading && listCount === 0 ? (
          <div className="space-y-2.5" aria-label="任务加载中">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-lg border bg-card p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="h-3.5 w-1/2 rounded bg-muted" />
                  <div className="h-4 w-20 rounded-full bg-muted" />
                </div>
                <div className="mt-2 h-4 w-2/3 rounded-full bg-muted" />
                <div className="mt-2 h-3 w-1/2 rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-destructive/30 bg-destructive/5 px-6 py-10 text-center">
            <p className="text-sm font-medium text-destructive">任务加载失败</p>
            <p className="mt-1 text-xs text-muted-foreground">
              请检查数据库连接后重试。
            </p>
          </div>
        ) : visibleGroups.length > 0 ? (
          <div className="space-y-3">
            {visibleGroups.map((group) => (
              <div key={group.key}>
                {group.title && (
                  <div className="mb-1.5 flex items-center gap-2 px-0.5">
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {group.title}
                    </span>
                    <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] leading-none text-muted-foreground tabular-nums">
                      {group.tasks.length}
                    </span>
                    <span className="h-px flex-1 bg-border" />
                  </div>
                )}
                <ItemGroup className="gap-2.5">
                  {group.tasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      selected={task.id === selectedId}
                      onSelect={onSelect}
                      onToggleStatus={onToggleStatus}
                      onTogglePin={onTogglePin}
                      actionsDisabled={actionsDisabled}
                    />
                  ))}
                </ItemGroup>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed bg-card/50 px-6 py-10 text-center">
            <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Inbox className="size-5" />
            </div>
            <p className="mt-3 text-sm font-medium">{emptyTitle}</p>
            <p className="mt-1 max-w-56 text-xs leading-relaxed text-muted-foreground">
              {emptyDescription}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
