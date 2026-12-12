import {
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  CirclePause,
  CirclePlay,
  Clock,
  Pin,
  PinOff,
} from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Item, ItemContent, ItemTitle } from "@/components/ui/item";
import type { TaskVO } from "@/models/task";
import {
  canModifyTask,
  isOverdue,
  parseTags,
  PRIORITY_META,
  STATUS_META,
} from "@/lib/task-utils";

interface TaskCardProps {
  task: TaskVO;
  selected: boolean;
  onSelect: (id: number | null) => void;
  onToggleStatus: (task: TaskVO) => void;
  onTogglePin: (task: TaskVO) => void;
  actionsDisabled: boolean;
}

export function TaskCard({
  task,
  selected,
  onSelect,
  onToggleStatus,
  onTogglePin,
  actionsDisabled,
}: TaskCardProps) {
  const priority = PRIORITY_META[task.priority];
  const status = STATUS_META[task.status];
  const tags = parseTags(task.tags);
  const overdue = isOverdue(task);
  const editable = canModifyTask(task);
  const finished = task.status === 2;
  const canceled = task.status === 4;
  const ended = finished || canceled;
  const startDate = task.startAt;
  const endDate = ended
    ? (task.endAt ?? task.updatedAt.slice(0, 10))
    : task.dueAt;
  const endLabel = ended ? "结束" : "截止";
  const dateTitle =
    startDate && endDate
      ? `开始 ${startDate}，${endLabel} ${endDate}`
      : startDate
        ? `开始 ${startDate}`
        : endDate
          ? `${endLabel} ${endDate}`
          : "未排期";

  const toggle = () => onSelect(selected ? null : task.id);

  return (
    <Item
      variant="outline"
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`查看任务：${task.title}`}
      onClick={toggle}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) {
          return;
        }
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggle();
        }
      }}
      className={cn(
        "group/task relative w-full cursor-pointer flex-nowrap items-stretch gap-0 overflow-hidden rounded-lg bg-card py-0 shadow-xs transition-all outline-none",
        "hover:border-primary/35 hover:shadow-sm",
        "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
        selected &&
          "border-primary bg-primary/[0.035] shadow-sm ring-1 ring-primary/15 hover:border-primary",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "w-1 shrink-0 self-stretch",
          priority.accent,
          (finished || canceled) && "opacity-40",
        )}
      />
      <ItemContent className="min-w-0 gap-1.5 px-2.5 py-2.5">
        <div className="flex items-start justify-between gap-1.5">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            {task.pinned && (
              <Pin className="size-3.5 shrink-0 fill-amber-400 text-amber-500" />
            )}
            {finished && (
              <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            )}
            <ItemTitle
              className={cn(
                "max-w-full truncate text-sm font-semibold text-foreground",
                canceled && "text-muted-foreground line-through",
              )}
              title={task.title}
            >
              {task.title}
            </ItemTitle>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-1">
            {overdue && (
              <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] leading-none font-medium whitespace-nowrap text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                已逾期
              </span>
            )}
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[11px] leading-none font-semibold whitespace-nowrap",
                status.badge,
              )}
            >
              {status.label}
            </span>
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[11px] leading-none font-semibold whitespace-nowrap",
                priority.badge,
              )}
            >
              {priority.label}
            </span>
          </div>
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1">
            {tags.map((tag) => (
              <span
                key={tag}
                className="max-w-28 truncate rounded-full bg-muted px-1.5 py-0.5 text-[10px] leading-none font-medium text-muted-foreground"
                title={tag}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-1.5">
          <div className="flex min-w-0 items-center text-[11px] whitespace-nowrap text-muted-foreground">
            {startDate && endDate ? (
              <span
                className="inline-flex items-center gap-1 whitespace-nowrap"
                title={dateTitle}
              >
                <CalendarRange className="size-3 shrink-0" />
                <span>{startDate}</span>
                <span className="text-muted-foreground/60">→</span>
                <span
                  className={cn(
                    overdue && "font-medium text-red-600 dark:text-red-400",
                  )}
                >
                  {endDate}
                </span>
              </span>
            ) : startDate ? (
              <span
                className="inline-flex items-center gap-1 whitespace-nowrap"
                title={dateTitle}
              >
                <Clock className="size-3 shrink-0" />
                开始 {startDate}
              </span>
            ) : endDate ? (
              <span
                className={cn(
                  "inline-flex items-center gap-1 whitespace-nowrap",
                  overdue && "font-medium text-red-600 dark:text-red-400",
                )}
                title={dateTitle}
              >
                <CalendarDays className="size-3 shrink-0" />
                {endLabel} {endDate}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <CalendarDays className="size-3 shrink-0" />
                未排期
              </span>
            )}
          </div>

          {editable && (
            <div className="flex shrink-0 items-center gap-0.5">
              <Button
                variant="ghost"
                size="icon-xs"
                className="text-muted-foreground hover:text-foreground"
                title={task.status === 1 ? "暂停任务" : "恢复待办"}
                aria-label={task.status === 1 ? "暂停任务" : "恢复待办"}
                disabled={actionsDisabled}
                onClick={(event) => {
                  event.stopPropagation();
                  onToggleStatus(task);
                }}
              >
                {task.status === 1 ? <CirclePause /> : <CirclePlay />}
              </Button>
              <Button
                variant="ghost"
                size="icon-xs"
                className="text-muted-foreground hover:text-foreground"
                title={task.pinned ? "取消置顶" : "置顶任务"}
                aria-label={task.pinned ? "取消置顶" : "置顶任务"}
                disabled={actionsDisabled}
                onClick={(event) => {
                  event.stopPropagation();
                  onTogglePin(task);
                }}
              >
                {task.pinned ? <PinOff /> : <Pin />}
              </Button>
            </div>
          )}
        </div>
      </ItemContent>
    </Item>
  );
}
