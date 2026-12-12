import { CalendarRange } from "lucide-react";
import { cn } from "cn";

import { TaskListPane } from "@/components/task/task-list-pane";
import { Input } from "@/components/ui/input";
import type { TaskVO } from "@/models/task";
import { formatDate } from "@/utils/date";
import {
  formatMonthDay,
  formatWeekday,
  getUpcomingDates,
  TASK_TAB_META,
} from "@/lib/task-utils";

interface DailyTabProps {
  tasks: TaskVO[];
  total: number;
  selectedDate: string;
  selectedId: number | null;
  loading: boolean;
  error: boolean;
  actionsDisabled: boolean;
  onDateChange: (date: string) => void;
  onSelect: (id: number | null) => void;
  onTogglePin: (task: TaskVO) => void;
  onToggleStatus: (task: TaskVO) => void;
}

function DailyDatePicker({
  selectedDate,
  onDateChange,
}: {
  selectedDate: string;
  onDateChange: (date: string) => void;
}) {
  const today = formatDate();
  const dates = getUpcomingDates(7, today);

  return (
    <div className="rounded-lg border bg-card p-2 shadow-xs">
      <div className="mb-1.5 flex items-center gap-2">
        <div className="flex flex-1 items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
          <CalendarRange className="size-3.5" />
          今天及未来 6 天
        </div>
        <Input
          type="date"
          min={today}
          value={selectedDate}
          onChange={(event) => {
            const next = event.target.value;
            if (next && next >= today) {
              onDateChange(next);
            }
          }}
          aria-label="选择要查看的日期"
          title="只能选择今天及之后的日期"
          className="h-7 w-[8.5rem] px-2 text-[11px]"
        />
      </div>
      <div className="grid grid-cols-7 gap-1">
        {dates.map((date) => {
          const active = date === selectedDate;
          const isToday = date === today;
          return (
            <button
              key={date}
              type="button"
              onClick={() => onDateChange(date)}
              title={`${date} ${formatWeekday(date)}`}
              className={cn(
                "flex flex-col items-center rounded-md border px-0.5 py-1 transition-colors",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-transparent bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground",
                isToday && !active && "border-primary/30",
              )}
            >
              <span className="text-[10px] leading-none font-medium tabular-nums">
                {formatMonthDay(date)}
              </span>
              <span
                className={cn(
                  "mt-1 text-[9px] leading-none",
                  active
                    ? "text-primary-foreground/80"
                    : "text-muted-foreground",
                )}
              >
                {isToday ? "今天" : formatWeekday(date)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function DailyTab({
  tasks,
  total,
  selectedDate,
  selectedId,
  loading,
  error,
  actionsDisabled,
  onDateChange,
  onSelect,
  onTogglePin,
  onToggleStatus,
}: DailyTabProps) {
  return (
    <TaskListPane
      title={TASK_TAB_META.daily.label}
      description={`查看 ${selectedDate} 的任务`}
      icon={<CalendarRange className="size-4" />}
      iconClassName="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300"
      count={total}
      controls={
        <DailyDatePicker
          selectedDate={selectedDate}
          onDateChange={onDateChange}
        />
      }
      groups={[{ key: "daily", tasks }]}
      loading={loading}
      error={error}
      selectedId={selectedId}
      onSelect={onSelect}
      onTogglePin={onTogglePin}
      onToggleStatus={onToggleStatus}
      actionsDisabled={actionsDisabled}
      emptyTitle="这一天没有任务"
      emptyDescription="选择其他日期，或去「待办任务」中安排新的任务。"
    />
  );
}
