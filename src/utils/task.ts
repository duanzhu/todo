import type { Task } from "@/db/types/task";
import { Temporal } from "temporal-polyfill";

const PRIORITY_WEIGHT: Record<number, number> = { 0: 90, 1: 30, 2: 7, 3: 1 };
const DEFAULT_WEIGHT = PRIORITY_WEIGHT[3];

const STATUS_RANK: Record<number, number> = { 1: 0, 3: 1 };

const EPSILON = 1e-9;

type PlainDate = Temporal.PlainDate;

function daysBetween(from: PlainDate, to: PlainDate): number {
  return from.until(to, { largestUnit: "day" }).days;
}

function toPlainDate(value: string | null | undefined): PlainDate | null {
  if (!value) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!m) return null;
  try {
    return Temporal.PlainDate.from(`${m[1]}-${m[2]}-${m[3]}`);
  } catch {
    return null;
  }
}

function dueInfo(task: Task, today: PlainDate) {
  const due = toPlainDate(task.dueAt);
  const bucket: 0 | 1 | 2 =
    due == null ? 2 : Temporal.PlainDate.compare(due, today) < 0 ? 0 : 1;
  return { due, bucket } as const;
}

function urgencyOf(task: Task, due: PlainDate, today: PlainDate): number {
  const remainDays = Math.max(1, daysBetween(today, due) + 1);
  return (PRIORITY_WEIGHT[task.priority] ?? DEFAULT_WEIGHT) / remainDays;
}

function compareStartAt(a: Task, b: Task): number {
  const sa = toPlainDate(a.startAt);
  const sb = toPlainDate(b.startAt);
  if (sa == null && sb == null) return 0;
  if (sa == null) return 1;
  if (sb == null) return -1;
  return Temporal.PlainDate.compare(sa, sb);
}

function compareTask(a: Task, b: Task, today: PlainDate): number {
  const pinA = a.pinned ? 1 : 0;
  const pinB = b.pinned ? 1 : 0;
  if (pinA !== pinB) return pinB - pinA;

  const rankA = STATUS_RANK[a.status] ?? 2;
  const rankB = STATUS_RANK[b.status] ?? 2;
  if (rankA !== rankB) return rankA - rankB;

  const da = dueInfo(a, today);
  const db = dueInfo(b, today);
  if (da.bucket !== db.bucket) return da.bucket - db.bucket;

  if (da.bucket === 0) {
    if (a.priority !== b.priority) return a.priority - b.priority;
    const overdueA = daysBetween(da.due as PlainDate, today);
    const overdueB = daysBetween(db.due as PlainDate, today);
    if (overdueA !== overdueB) return overdueB - overdueA;
    return compareStartAt(a, b) || a.id - b.id;
  }

  if (da.bucket === 1) {
    const ua = urgencyOf(a, da.due as PlainDate, today);
    const ub = urgencyOf(b, db.due as PlainDate, today);
    const diff = ua - ub;
    if (Math.abs(diff) > EPSILON) return diff < 0 ? 1 : -1;
    if (a.priority !== b.priority) return a.priority - b.priority;
    return compareStartAt(a, b) || a.id - b.id;
  }

  if (a.priority !== b.priority) return a.priority - b.priority;
  return compareStartAt(a, b) || a.id - b.id;
}

interface SortOptions {
  today?: Temporal.PlainDate;
}

export function sortTasks(
  rows: readonly Task[],
  options: SortOptions = {},
): Task[] {
  const today = options.today ?? Temporal.Now.plainDateISO();
  return [...rows].sort((a, b) => compareTask(a, b, today));
}
