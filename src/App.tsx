import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useDebounce } from "use-debounce";
import {
  CalendarDays,
  CheckCheck,
  ListTodo,
  Plus,
  Sparkles,
} from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TodoTab from "@/tabs/todo-tab";
import DailyTab from "@/tabs/daily-tab";
import CompletedTab from "@/tabs/completed-tab";
import { TaskDetail } from "@/components/task/task-detail";
import { TaskFormDialog } from "@/components/task/task-form-dialog";
import { TaskDeleteDialog } from "@/components/task/task-delete-dialog";
import { TaskStatusDialog } from "@/components/task/task-status-dialog";
import {
  getDailyTotal,
  getEndedTags,
  getEndedTotal,
  getTagsTotal,
  getTodoTags,
  getTodoTotal,
  getTotal,
  queryDaily,
  queryEnded,
  queryTodo,
  remove,
  setPinned,
  setStatus,
} from "@/services/todo.service";
import type {
  EndedFilter,
  EndedStatus,
  Status,
  TaskVO,
  TodoFilter,
} from "@/models/task";
import {
  canModifyTask,
  createDefaultEndedFilter,
  createEmptyTodoFilter,
  TASK_TAB_META,
  type TaskTab,
} from "@/lib/task-utils";
import { taskKeys } from "@/lib/query-keys";
import { formatDate } from "@/utils/date";
import "@/App.css";
import { checkForUpdates } from "@/updater";

const TAB_ORDER: TaskTab[] = ["todo", "daily", "ended"];

const TAB_ICON: Record<TaskTab, ReactNode> = {
  todo: <ListTodo className="size-4" />,
  daily: <CalendarDays className="size-4" />,
  ended: <CheckCheck className="size-4" />,
};

const TAB_ICON_CLASS: Record<TaskTab, string> = {
  todo: "bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-300",
  daily:
    "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300",
  ended: "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300",
};

type FormState = { mode: "create" } | { mode: "edit"; task: TaskVO } | null;

type StatusAction = { task: TaskVO; status: EndedStatus };

function App() {
  useEffect(() => {
    const timer = setTimeout(() => {
      checkForUpdates(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);
  const [activeTab, setActiveTab] = useState<TaskTab>("todo");
  const [todoFilters, setTodoFilters] = useState<TodoFilter>(
    createEmptyTodoFilter,
  );
  const [endedFilters, setEndedFilters] = useState<EndedFilter>(
    createDefaultEndedFilter,
  );
  const [debouncedTodoFilters] = useDebounce(todoFilters, 200);
  const [debouncedEndedFilters] = useDebounce(endedFilters, 200);
  const [selectedDate, setSelectedDate] = useState(() => formatDate());
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [formState, setFormState] = useState<FormState>(null);
  const [deleteTarget, setDeleteTarget] = useState<TaskVO | null>(null);
  const [statusAction, setStatusAction] = useState<StatusAction | null>(null);
  const queryClient = useQueryClient();

  const todoQuery = useQuery({
    queryKey: ["tasks", "todo", debouncedTodoFilters],
    queryFn: () => queryTodo(debouncedTodoFilters),
    enabled: activeTab === "todo",
    placeholderData: (previous) => previous,
  });

  const dailyQuery = useQuery({
    queryKey: ["tasks", "daily", selectedDate],
    queryFn: () => queryDaily(selectedDate),
    enabled: activeTab === "daily",
  });

  const endedQuery = useQuery({
    queryKey: ["tasks", "ended", debouncedEndedFilters],
    queryFn: () => queryEnded(debouncedEndedFilters),
    enabled: activeTab === "ended",
    placeholderData: (previous) => previous,
  });

  const commonStatsQuery = useQuery({
    queryKey: ["stats", "common"],
    queryFn: async () => {
      const [total, tagsTotal, todoTotal, endedTotal] = await Promise.all([
        getTotal(),
        getTagsTotal(),
        getTodoTotal(),
        getEndedTotal(),
      ]);
      return { total, tagsTotal, todoTotal, endedTotal };
    },
  });

  const dailyTotalQuery = useQuery({
    queryKey: ["stats", "daily", selectedDate],
    queryFn: () => getDailyTotal(selectedDate),
  });

  const todoTagsQuery = useQuery({
    queryKey: ["tags", "todo"],
    queryFn: getTodoTags,
  });

  const endedTagsQuery = useQuery({
    queryKey: ["tags", "ended"],
    queryFn: getEndedTags,
  });

  const todoTasks = todoQuery.data ?? [];
  const dailyTasks = dailyQuery.data ?? [];
  const endedTasks = endedQuery.data ?? [];

  const activeTasks =
    activeTab === "todo"
      ? todoTasks
      : activeTab === "daily"
        ? dailyTasks
        : endedTasks;
  const activeLoading =
    activeTab === "todo"
      ? todoQuery.isPending
      : activeTab === "daily"
        ? dailyQuery.isPending
        : endedQuery.isPending;
  const activeError =
    activeTab === "todo"
      ? todoQuery.isError
      : activeTab === "daily"
        ? dailyQuery.isError
        : endedQuery.isError;

  const selectedTask =
    activeTasks.find((task) => task.id === selectedId) ?? null;

  const commonStats = commonStatsQuery.data ?? {
    total: 0,
    tagsTotal: 0,
    todoTotal: 0,
    endedTotal: 0,
  };
  const dailyTotal = dailyTotalQuery.data ?? 0;
  const counts: Record<TaskTab, number> = {
    todo: commonStats.todoTotal,
    daily: dailyTotal,
    ended: commonStats.endedTotal,
  };

  const todoTagOptions = todoTagsQuery.data ?? [];
  const endedTagOptions = endedTagsQuery.data ?? [];
  const formTagOptions = useMemo(
    () =>
      [...new Set([...todoTagOptions, ...endedTagOptions])].sort((a, b) =>
        a.localeCompare(b),
      ),
    [todoTagOptions, endedTagOptions],
  );

  const invalidateTaskData = () => {
    queryClient.invalidateQueries({ queryKey: taskKeys.tasks });
    queryClient.invalidateQueries({ queryKey: taskKeys.stats });
    queryClient.invalidateQueries({ queryKey: taskKeys.tags });
  };

  const pinMutation = useMutation({
    mutationFn: async ({ id, pinned }: { id: number; pinned: boolean }) => {
      const ok = await setPinned(id, pinned);
      if (!ok) {
        throw new Error("置顶状态更新失败");
      }
    },
    onSuccess: invalidateTaskData,
  });

  const toggleStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: Status }) => {
      const ok = await setStatus(id, status);
      if (!ok) {
        throw new Error("任务状态更新失败");
      }
    },
    onSuccess: invalidateTaskData,
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: EndedStatus }) => {
      const ok = await setStatus(id, status);
      if (!ok) {
        throw new Error("任务状态更新失败");
      }
    },
    onSuccess: (_data, variables) => {
      invalidateTaskData();
      setStatusAction(null);
      setSelectedId((current) => (current === variables.id ? null : current));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const ok = await remove(id);
      if (!ok) {
        throw new Error("删除任务失败");
      }
    },
    onSuccess: (_data, id) => {
      invalidateTaskData();
      setDeleteTarget(null);
      setSelectedId((current) => (current === id ? null : current));
    },
  });

  const handleTabChange = (value: string) => {
    setActiveTab(value as TaskTab);
    setSelectedId(null);
  };

  const handleDateChange = (date: string) => {
    setSelectedDate(date);
    setSelectedId(null);
  };

  const handleTogglePin = (task: TaskVO) => {
    if (canModifyTask(task)) {
      pinMutation.mutate({ id: task.id, pinned: !task.pinned });
    }
  };

  const handleToggleStatus = (task: TaskVO) => {
    if (canModifyTask(task)) {
      toggleStatusMutation.mutate({
        id: task.id,
        status: task.status === 1 ? 3 : 1,
      });
    }
  };

  const handleEdit = (task: TaskVO) => {
    if (canModifyTask(task)) {
      setFormState({ mode: "edit", task });
    }
  };

  const handleDelete = (task: TaskVO) => {
    if (canModifyTask(task)) {
      deleteMutation.reset();
      setDeleteTarget(task);
    }
  };

  const handleComplete = (task: TaskVO) => {
    if (task.status === 1) {
      statusMutation.reset();
      setStatusAction({ task, status: 2 });
    }
  };

  const handleCancel = (task: TaskVO) => {
    if (task.status === 1 || task.status === 3) {
      statusMutation.reset();
      setStatusAction({ task, status: 4 });
    }
  };

  const handleFormSaved = (mode: "create" | "edit") => {
    invalidateTaskData();
    if (mode === "create") {
      setActiveTab("todo");
      setTodoFilters(createEmptyTodoFilter());
      setSelectedId(null);
    }
  };

  const actionsDisabled =
    pinMutation.isPending ||
    toggleStatusMutation.isPending ||
    statusMutation.isPending ||
    deleteMutation.isPending;

  return (
    <div className="h-dvh w-screen overflow-hidden bg-background text-foreground">
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        orientation="vertical"
        className="flex h-full w-full flex-row gap-0"
      >
        <aside className="flex w-24 shrink-0 flex-col border-r bg-muted/30">
          <div className="flex h-14 shrink-0 items-center justify-center border-b border-border/60">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Sparkles className="size-4" />
            </span>
          </div>

          <TabsList className="flex w-full flex-col items-stretch gap-1.5 rounded-none bg-transparent p-2">
            {TAB_ORDER.map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                title={TASK_TAB_META[tab].label}
                className="group/tab flex h-auto w-full flex-none flex-col gap-1 rounded-xl px-1.5 py-2.5 text-center data-active:bg-background data-active:shadow-sm"
              >
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-lg transition-transform group-hover/tab:scale-105",
                    TAB_ICON_CLASS[tab],
                  )}
                >
                  {TAB_ICON[tab]}
                </span>
                <span className="text-[10px] leading-none font-medium">
                  {TASK_TAB_META[tab].label}
                </span>
                <span className="text-[10px] leading-none text-muted-foreground tabular-nums">
                  {counts[tab]}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="px-2 pt-1">
            <Button
              size="sm"
              className="w-full gap-1 px-1.5"
              onClick={() => setFormState({ mode: "create" })}
            >
              <Plus />
              新增
            </Button>
          </div>

          <div className="mt-auto px-2 pb-3 text-center text-[10px] leading-relaxed text-muted-foreground">
            <p>{commonStats.total} 个任务</p>
            <p>{commonStats.tagsTotal} 个标签</p>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1">
          <main className="flex w-80 shrink-0 flex-col">
            <TabsContent value="todo" className="m-0 flex h-full min-h-0">
              <TodoTab
                tasks={todoTasks}
                total={counts.todo}
                filters={todoFilters}
                tagOptions={todoTagOptions}
                selectedId={selectedId}
                loading={activeTab === "todo" && activeLoading}
                error={activeTab === "todo" && activeError}
                actionsDisabled={actionsDisabled}
                onFiltersChange={setTodoFilters}
                onResetFilters={() => setTodoFilters(createEmptyTodoFilter())}
                onSelect={setSelectedId}
                onTogglePin={handleTogglePin}
                onToggleStatus={handleToggleStatus}
              />
            </TabsContent>

            <TabsContent value="daily" className="m-0 flex h-full min-h-0">
              <DailyTab
                tasks={dailyTasks}
                total={counts.daily}
                selectedDate={selectedDate}
                selectedId={selectedId}
                loading={activeTab === "daily" && activeLoading}
                error={activeTab === "daily" && activeError}
                actionsDisabled={actionsDisabled}
                onDateChange={handleDateChange}
                onSelect={setSelectedId}
                onTogglePin={handleTogglePin}
                onToggleStatus={handleToggleStatus}
              />
            </TabsContent>

            <TabsContent value="ended" className="m-0 flex h-full min-h-0">
              <CompletedTab
                tasks={endedTasks}
                total={counts.ended}
                filters={endedFilters}
                tagOptions={endedTagOptions}
                selectedId={selectedId}
                loading={activeTab === "ended" && activeLoading}
                error={activeTab === "ended" && activeError}
                actionsDisabled={actionsDisabled}
                onFiltersChange={setEndedFilters}
                onResetFilters={() =>
                  setEndedFilters(createDefaultEndedFilter())
                }
                onSelect={setSelectedId}
                onTogglePin={handleTogglePin}
                onToggleStatus={handleToggleStatus}
              />
            </TabsContent>
          </main>

          <TaskDetail
            task={selectedTask}
            onClose={() => setSelectedId(null)}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onComplete={handleComplete}
            onCancel={handleCancel}
          />
        </div>
      </Tabs>

      <TaskFormDialog
        key={
          formState?.mode === "edit" ? `edit-${formState.task.id}` : "create"
        }
        open={formState !== null}
        task={formState?.mode === "edit" ? formState.task : null}
        tagOptions={formTagOptions}
        onOpenChange={(open) => {
          if (!open) {
            setFormState(null);
          }
        }}
        onSaved={handleFormSaved}
      />

      <TaskDeleteDialog
        task={deleteTarget}
        pending={deleteMutation.isPending}
        error={
          deleteMutation.isError
            ? deleteMutation.error instanceof Error
              ? deleteMutation.error.message
              : "删除失败，请稍后重试"
            : undefined
        }
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            deleteMutation.reset();
          }
        }}
        onConfirm={() => {
          if (deleteTarget) {
            deleteMutation.mutate(deleteTarget.id);
          }
        }}
      />

      <TaskStatusDialog
        task={statusAction?.task ?? null}
        status={statusAction?.status ?? null}
        pending={statusMutation.isPending}
        error={
          statusMutation.isError
            ? statusMutation.error instanceof Error
              ? statusMutation.error.message
              : "状态更新失败，请稍后重试"
            : undefined
        }
        onOpenChange={(open) => {
          if (!open) {
            setStatusAction(null);
            statusMutation.reset();
          }
        }}
        onConfirm={() => {
          if (statusAction) {
            statusMutation.mutate({
              id: statusAction.task.id,
              status: statusAction.status,
            });
          }
        }}
      />
    </div>
  );
}

export default App;
