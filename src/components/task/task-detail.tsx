import { type ReactNode } from "react";
import {
  Ban,
  CalendarDays,
  CircleCheck,
  Clock,
  FileText,
  MousePointerClick,
  PanelRight,
  Pencil,
  Pin,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { TaskVO } from "@/models/task";
import {
  canModifyTask,
  isOverdue,
  parseTags,
  PRIORITY_META,
  STATUS_META,
} from "@/lib/task-utils";

interface TaskDetailProps {
  task: TaskVO | null;
  onClose: () => void;
  onEdit: (task: TaskVO) => void;
  onDelete: (task: TaskVO) => void;
  onComplete: (task: TaskVO) => void;
  onCancel: (task: TaskVO) => void;
}

function MetaBadge({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] leading-none font-medium",
        className,
      )}
    >
      {children}
    </span>
  );
}

function SectionTitle({
  icon,
  children,
}: {
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <h3 className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
      {icon}
      {children}
    </h3>
  );
}

function InfoField({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string;
  valueClassName?: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] leading-tight text-muted-foreground">{label}</p>
      <p
        className={cn(
          "mt-0.5 text-xs leading-snug wrap-break-word text-foreground",
          valueClassName,
        )}
      >
        {value}
      </p>
    </div>
  );
}

export function TaskDetail({
  task,
  onClose,
  onEdit,
  onDelete,
  onComplete,
  onCancel,
}: TaskDetailProps) {
  const editable = task ? canModifyTask(task) : false;
  const canComplete = task?.status === 1;
  const canCancel = task?.status === 1 || task?.status === 3;

  return (
    <aside className="flex h-full min-w-0 flex-1 flex-col border-l bg-background">
      <div className="flex h-14 shrink-0 items-center justify-between border-b px-3.5">
        <div className="flex items-center gap-2 text-sm font-medium">
          <PanelRight className="size-4 text-muted-foreground" />
          任务详情
        </div>
        {task && (
          <div className="flex items-center gap-0.5">
            {canComplete && (
              <Button
                variant="ghost"
                size="icon-sm"
                title="完成任务"
                aria-label="完成任务"
                className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400"
                onClick={() => onComplete(task)}
              >
                <CircleCheck />
              </Button>
            )}
            {canCancel && (
              <Button
                variant="ghost"
                size="icon-sm"
                title="取消任务"
                aria-label="取消任务"
                className="text-amber-600 hover:text-amber-700 dark:text-amber-400"
                onClick={() => onCancel(task)}
              >
                <Ban />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={!editable}
              title={editable ? "编辑任务" : "已完成/已取消的任务不可修改"}
              aria-label="编辑任务"
              onClick={() => onEdit(task)}
            >
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              disabled={!editable}
              title={editable ? "删除任务" : "已完成/已取消的任务不可删除"}
              aria-label="删除任务"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => onDelete(task)}
            >
              <Trash2 />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="关闭任务详情"
              onClick={onClose}
            >
              <X />
            </Button>
          </div>
        )}
      </div>

      {task ? (
        <TaskDetailBody task={task} />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <MousePointerClick className="size-5" />
          </div>
          <div>
            <p className="text-sm font-medium">未选择任务</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              点击中间列表中的卡片，在这里查看任务的完整详情。
            </p>
          </div>
        </div>
      )}
    </aside>
  );
}

function TaskDetailBody({ task }: { task: TaskVO }) {
  const priority = PRIORITY_META[task.priority];
  const status = STATUS_META[task.status];
  const tags = parseTags(task.tags);
  const overdue = isOverdue(task);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      <div className="grid grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] gap-4">
        <div className="min-w-0">
          <div className="flex items-start gap-1.5">
            <h2 className="min-w-0 flex-1 text-base leading-snug font-semibold break-words">
              {task.title}
            </h2>
            {task.pinned && (
              <Pin className="mt-0.5 size-4 shrink-0 fill-amber-400 text-amber-500" />
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <MetaBadge className={status.badge}>{status.label}</MetaBadge>
            <MetaBadge className={priority.badge}>{priority.label}</MetaBadge>
            {overdue && (
              <MetaBadge className="border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                已逾期
              </MetaBadge>
            )}
            {task.pinned && (
              <MetaBadge className="border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300">
                已置顶
              </MetaBadge>
            )}
          </div>

          <div className="mt-4">
            <SectionTitle icon={<Tag className="size-3.5" />}>
              标签
            </SectionTitle>
            {tags.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <MetaBadge
                    key={tag}
                    className="border-transparent bg-muted text-muted-foreground"
                  >
                    #{tag}
                  </MetaBadge>
                ))}
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-muted-foreground">暂无标签</p>
            )}
          </div>
        </div>

        <div>
          <SectionTitle icon={<CalendarDays className="size-3.5" />}>
            时间信息
          </SectionTitle>
          <div className="mt-2 space-y-2.5">
            <InfoField
              label="开始时间"
              value={task.startAt ?? "未设置"}
              valueClassName={!task.startAt ? "text-muted-foreground" : ""}
            />
            <InfoField
              label="截止时间"
              value={task.dueAt ?? "未设置"}
              valueClassName={
                overdue
                  ? "font-medium text-red-600 dark:text-red-400"
                  : !task.dueAt
                    ? "text-muted-foreground"
                    : ""
              }
            />
            <InfoField
              label="结束时间"
              value={task.endAt ?? "未设置"}
              valueClassName={!task.endAt ? "text-muted-foreground" : ""}
            />
          </div>
        </div>
      </div>

      <Separator className="my-4" />

      <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-4">
        <section className="min-w-0">
          <SectionTitle icon={<FileText className="size-3.5" />}>
            任务描述
          </SectionTitle>
          <p className="mt-2 text-xs leading-relaxed break-words whitespace-pre-wrap">
            {task.description?.trim() || (
              <span className="text-muted-foreground">暂无描述</span>
            )}
          </p>
        </section>

        <section className="min-w-0">
          <SectionTitle icon={<Clock className="size-3.5" />}>
            记录信息
          </SectionTitle>
          <div className="mt-2 space-y-2.5">
            <InfoField label="创建时间" value={task.createdAt} />
            <InfoField label="更新时间" value={task.updatedAt} />
            <InfoField label="任务 ID" value={`#${task.id}`} />
          </div>
        </section>
      </div>
    </div>
  );
}
