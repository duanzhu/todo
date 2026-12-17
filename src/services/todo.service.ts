import {
  insert,
  deleteById,
  update,
  updateStatus,
  updatePinned,
  selectCount,
  selectTodoCount,
  selectDailyCount,
  selectEndedCount,
  selectTodo,
  selectTodoTags,
  selectDaily,
  selectEnded,
  selectEndedTags,
  selectTags,
  selectById,
} from "@/db/task.db";
import {
  Priority,
  Status,
  TaskVO,
  CreateTaskInput,
  UpdateTaskInput,
  TodoFilter,
  EndedFilter,
} from "@/models/task";
import {
  PinnedUpdateParams,
  StatusUpdateParams,
  Task,
  TaskEndedQuery,
  TaskInsertParams,
  TaskTodoQuery,
  TaskUpdateParams,
} from "@/db/types/task";
import {
  formatDate,
  formatStoredDateTime,
  nowLocalIso,
  today,
} from "@/utils/date";
import { sortTasks } from "@/utils/task";

export async function add(task: CreateTaskInput): Promise<boolean> {
  const now = nowLocalIso();
  const params: TaskInsertParams = {
    title: task.title,
    priority:
      task.priority == null || task.priority === "" ? 2 : Number(task.priority),
    description: task.description === "" ? null : task.description,
    startAt: task.startAt === "" ? null : task.startAt,
    dueAt: task.dueAt === "" ? null : task.dueAt,
    tags: task.tags ? task.tags.join() : null,
    createdAt: now,
    updatedAt: now,
  };
  return insert(params);
}

export async function remove(id: number): Promise<boolean> {
  return deleteById(id);
}

export async function edit(task: UpdateTaskInput): Promise<boolean> {
  const params: TaskUpdateParams = {
    id: task.id,
    title: task.title,
    priority: Number(task.priority),
    description: task.description === "" ? null : task.description,
    startAt: task.startAt === "" ? null : task.startAt,
    dueAt: task.dueAt === "" ? null : task.dueAt,
    tags: task.tags ? task.tags.join() : null,
    updatedAt: nowLocalIso(),
  };
  return update(params);
}

export async function setStatus(id: number, status: Status): Promise<boolean> {
  const task: Task | null = await selectById(id);
  if (!task) {
    return false;
  }
  const params: StatusUpdateParams = {
    id,
    status,
    pinned: status === 2 || status === 4 ? 0 : task.pinned,
    endAt: status === 2 || status === 4 ? formatDate() : null,
    updatedAt: nowLocalIso(),
  };
  return updateStatus(params);
}

export async function setPinned(id: number, pinned: boolean): Promise<boolean> {
  const params: PinnedUpdateParams = {
    id,
    pinned: pinned ? 1 : 0,
    updatedAt: nowLocalIso(),
  };
  return updatePinned(params);
}

export async function getTotal(): Promise<number> {
  return selectCount();
}

export async function getTodoTotal(): Promise<number> {
  return selectTodoCount();
}

export async function getDailyTotal(): Promise<number> {
  const date: string = formatDate();
  return selectDailyCount(date);
}

export async function getEndedTotal(): Promise<number> {
  return selectEndedCount();
}

export async function queryTodo(filter: TodoFilter): Promise<TaskVO[]> {
  const query: TaskTodoQuery = {
    title: filter.title || null,
    priority:
      filter.priority == null || filter.priority === ""
        ? null
        : (Number(filter.priority) as Priority),
    status:
      filter.status == null || filter.status === ""
        ? [1, 3]
        : [Number(filter.status) as Status],
  };
  return selectTodo(query).then((rows) => {
    const filteredRows =
      filter.tags && filter.tags.length > 0
        ? rows.filter((row) => {
            const rowTags = row.tags
              ? row.tags
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean)
              : [];
            return filter.tags.some((tag) => rowTags.includes(tag));
          })
        : rows;
    return sortTasks(filteredRows).map(toTask);
  });
}

export async function queryDaily(date: string): Promise<TaskVO[]> {
  const today: string = formatDate();
  return selectDaily(date, today === date).then((rows) =>
    sortTasks(rows).map(toTask),
  );
}

export async function queryEnded(filter: EndedFilter): Promise<TaskVO[]> {
  const to = today();
  const defaultStart = to.subtract({ days: 6 });
  const query: TaskEndedQuery = {
    title: filter.title || null,
    priority:
      filter.priority == null || filter.priority === ""
        ? null
        : (Number(filter.priority) as Priority),
    status:
      filter.status == null || filter.status === ""
        ? [2, 4]
        : [Number(filter.status) as Status],
    startTime:
      filter.startTime == null || filter.startTime === ""
        ? formatDate(defaultStart)
        : filter.startTime,
    endTime:
      filter.endTime == null || filter.endTime === ""
        ? formatDate(to)
        : filter.endTime,
  };
  return selectEnded(query).then((rows) => {
    const filteredRows =
      filter.tags && filter.tags.length > 0
        ? rows.filter((row) => {
            const rowTags = row.tags
              ? row.tags
                  .split(",")
                  .map((t) => t.trim())
                  .filter(Boolean)
              : [];
            return filter.tags.some((tag) => rowTags.includes(tag));
          })
        : rows;
    return filteredRows.map(toTask);
  });
}

function toTask(row: Task): TaskVO {
  return {
    id: row.id,
    title: row.title,
    priority: row.priority as Priority,
    description: row.description,
    status: row.status as Status,
    pinned: row.pinned == 1,
    startAt: row.startAt,
    dueAt: row.dueAt,
    endAt: row.endAt,
    tags: row.tags,
    createdAt: formatStoredDateTime(row.createdAt),
    updatedAt: formatStoredDateTime(row.updatedAt),
  };
}

export async function getTagsTotal(): Promise<number> {
  const rows = await selectTags();
  return new Set(
    rows
      .flatMap((row) =>
        row.tags ? row.tags.split(",").map((t) => t.trim()) : [],
      )
      .filter(Boolean),
  ).size;
}

export async function getTodoTags(): Promise<string[]> {
  const rows = await selectTodoTags();
  return [
    ...new Set(
      rows.flatMap((row) =>
        row.tags ? row.tags.split(",").map((t) => t.trim()) : [],
      ),
    ),
  ]
    .filter(Boolean)
    .sort();
}

export async function getEndedTags(): Promise<string[]> {
  const rows = await selectEndedTags();
  return [
    ...new Set(
      rows.flatMap((row) =>
        row.tags ? row.tags.split(",").map((t) => t.trim()) : [],
      ),
    ),
  ]
    .filter(Boolean)
    .sort();
}
