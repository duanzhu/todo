import type {
  EndedFilter,
  Priority,
  Status,
  TaskVO,
  TodoFilter,
} from "@/models/task";
import { addDays, formatDate, weekdayOf } from "@/utils/date";

export type TaskTab = "todo" | "daily" | "ended";

export interface TaskTabMeta {
  label: string;
  description: string;
}

export const TASK_TAB_META: Record<TaskTab, TaskTabMeta> = {
  todo: {
    label: "待办任务",
    description: "待办与暂停中的任务",
  },
  daily: {
    label: "每日任务",
    description: "今天及未来 6 天的任务",
  },
  ended: {
    label: "结束任务",
    description: "已完成或已取消，默认最近 7 天",
  },
};

export const PRIORITY_META: Record<
  Priority,
  { label: string; badge: string; accent: string }
> = {
  0: {
    label: "P0",
    badge:
      "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300",
    accent: "bg-red-500",
  },
  1: {
    label: "P1",
    badge:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300",
    accent: "bg-amber-500",
  },
  2: {
    label: "P2",
    badge:
      "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300",
    accent: "bg-blue-500",
  },
  3: {
    label: "P3",
    badge:
      "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300",
    accent: "bg-slate-400",
  },
};

export const STATUS_META: Record<Status, { label: string; badge: string }> = {
  1: {
    label: "待办",
    badge:
      "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300",
  },
  2: {
    label: "完成",
    badge:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300",
  },
  3: {
    label: "暂停",
    badge:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300",
  },
  4: {
    label: "取消",
    badge:
      "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300",
  },
};

export function parseTags(tags: string | null | undefined): string[] {
  if (!tags) {
    return [];
  }
  return tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function isArchived(task: TaskVO): boolean {
  return task.status === 2 || task.status === 4;
}

export function canModifyTask(task: TaskVO): boolean {
  return task.status === 1 || task.status === 3;
}

export function isOverdue(task: TaskVO, today = formatDate()): boolean {
  if (task.status !== 1 || !task.dueAt) {
    return false;
  }
  return task.dueAt < today;
}

export function shiftDate(date: string, days: number): string {
  return addDays(date, days);
}

export function formatMonthDay(date: string): string {
  return date.slice(5);
}

const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

export function formatWeekday(date: string): string {
  return WEEKDAYS[weekdayOf(date)];
}

export function getUpcomingDates(
  count = 7,
  start = formatDate(),
): string[] {
  return Array.from({ length: count }, (_, index) =>
    shiftDate(start, index),
  );
}

export function createEmptyTodoFilter(): TodoFilter {
  return {
    title: "",
    priority: null,
    status: null,
    tags: [],
  };
}

export function createDefaultEndedFilter(): EndedFilter {
  const to = formatDate();
  return {
    title: "",
    priority: null,
    status: null,
    tags: [],
    startTime: shiftDate(to, -6),
    endTime: to,
  };
}
