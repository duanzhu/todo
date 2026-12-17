import { getDb, placeholders, likeValue, when, buildWhere } from "@/db/db";
import {
  Task,
  TaskInsertParams,
  TaskUpdateParams,
  StatusUpdateParams,
  PinnedUpdateParams,
  TaskTodoQuery,
  TaskEndedQuery,
} from "@/db/types/task";

export async function insert(row: TaskInsertParams): Promise<boolean> {
  const db = await getDb();
  const queryResult = await db.execute(
    `INSERT INTO task (title, priority, description, start_at, due_at, tags, created_at, updated_at) VALUES
      (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
    [
      row.title,
      row.priority,
      row.description,
      row.startAt,
      row.dueAt,
      row.tags,
      row.createdAt,
      row.updatedAt,
    ],
  );
  return queryResult.rowsAffected > 0;
}

export async function deleteById(id: number): Promise<boolean> {
  const db = await getDb();
  const queryResult = await db.execute(
    `DELETE FROM task
      WHERE id = ?1`,
    [id],
  );
  return queryResult.rowsAffected > 0;
}

export async function update(row: TaskUpdateParams): Promise<boolean> {
  const db = await getDb();
  const queryResult = await db.execute(
    `UPDATE task
      SET title = ?2,
      priority = ?3,
      description = ?4,
      start_at = ?5,
      due_at = ?6,
      tags = ?7,
      updated_at = ?8
      WHERE id = ?1`,
    [
      row.id,
      row.title,
      row.priority,
      row.description,
      row.startAt,
      row.dueAt,
      row.tags,
      row.updatedAt,
    ],
  );
  return queryResult.rowsAffected > 0;
}

export async function updateStatus(row: StatusUpdateParams): Promise<boolean> {
  const db = await getDb();
  const queryResult = await db.execute(
    `UPDATE task 
      SET status = ?2,
      pinned = ?3,
      end_at = ?4,
      updated_at = ?5
      WHERE id = ?1`,
    [row.id, row.status, row.pinned, row.endAt, row.updatedAt],
  );
  return queryResult.rowsAffected > 0;
}

export async function updatePinned(row: PinnedUpdateParams): Promise<boolean> {
  const db = await getDb();
  const queryResult = await db.execute(
    `UPDATE task 
      SET pinned = ?2,
      updated_at = ?3
      WHERE id = ?1`,
    [row.id, row.pinned, row.updatedAt],
  );
  return queryResult.rowsAffected > 0;
}

export async function selectCount(): Promise<number> {
  const db = await getDb();
  return db
    .select<{ total: number }[]>(`SELECT COUNT(*) as total FROM task`)
    .then((res) => Number(res[0]?.total ?? 0));
}

export async function selectTodoCount(): Promise<number> {
  const db = await getDb();
  return db
    .select<{ total: number }[]>(
      `SELECT COUNT(*) as total FROM task
        WHERE status IN (1, 3)`,
    )
    .then((res) => Number(res[0]?.total ?? 0));
}

export async function selectDailyCount(date: string): Promise<number> {
  const db = await getDb();
  return db
    .select<{ total: number }[]>(
      `SELECT COUNT(*) as total FROM task
        WHERE (start_at IS NULL OR start_at <= ?1)
        AND status IN (1, 3)`,
      [date],
    )
    .then((res) => Number(res[0]?.total ?? 0));
}

export async function selectEndedCount(): Promise<number> {
  const db = await getDb();
  return db
    .select<{ total: number }[]>(
      `SELECT COUNT(*) as total FROM task
      WHERE status IN (2, 4)`,
    )
    .then((res) => Number(res[0]?.total ?? 0));
}

export async function selectTodo(query: TaskTodoQuery): Promise<Task[]> {
  const db = await getDb();
  const { where, params } = buildWhere([
    when(
      query.title != null && query.title.length > 0,
      `title LIKE ? ESCAPE '\\'`,
      likeValue(query.title),
    ),
    when(query.priority != null, "priority = ?", query.priority),
    when(
      query.status.length > 0,
      `status IN (${placeholders(query.status.length)})`,
      ...query.status,
    ),
  ]);
  return db.select<Task[]>(
    `SELECT id, title, priority, description, status, pinned, start_at as startAt, due_at as dueAt, end_at as endAt, tags, created_at as createdAt, updated_at as updatedAt FROM task ${where}`,
    params,
  );
}

export async function selectDaily(
  date: string,
  overdue: boolean = false,
): Promise<Task[]> {
  const db = await getDb();
  return overdue
    ? db.select<Task[]>(
        `SELECT id, title, priority, description, status, pinned, start_at as startAt, due_at as dueAt, end_at as endAt, tags, created_at as createdAt, updated_at as updatedAt FROM task
      WHERE (start_at IS NULL OR start_at <= ?1)
      AND status IN (1, 3)`,
        [date],
      )
    : db.select<Task[]>(
        `SELECT id, title, priority, description, status, pinned, start_at as startAt, due_at as dueAt, end_at as endAt, tags, created_at as createdAt, updated_at as updatedAt FROM task
      WHERE (start_at IS NULL OR start_at <= ?1)
      AND (due_at IS NULL OR due_at >= ?1)
      AND status IN (1, 3)`,
        [date],
      );
}

export async function selectEnded(query: TaskEndedQuery): Promise<Task[]> {
  const db = await getDb();
  const { where, params } = buildWhere([
    when(
      query.title != null && query.title.length > 0,
      `title LIKE ? ESCAPE '\\'`,
      likeValue(query.title),
    ),
    when(query.priority != null, "priority = ?", query.priority),
    when(
      query.status.length > 0,
      `status IN (${placeholders(query.status.length)})`,
      ...query.status,
    ),
    when(query.startTime != null, `end_at >= ?`, query.startTime),
    when(query.endTime != null, `end_at <= ?`, query.endTime),
  ]);
  return db.select<Task[]>(
    `SELECT id, title, priority, description, status, pinned, start_at as startAt, due_at as dueAt, end_at as endAt, tags, created_at as createdAt, updated_at as updatedAt FROM task ${where} 
      ORDER BY end_at DESC, id DESC`,
    params,
  );
}

export async function selectTags(): Promise<Pick<Task, "tags">[]> {
  const db = await getDb();
  return db.select<Task[]>(`SELECT DISTINCT(tags) FROM task`);
}

export async function selectTodoTags(): Promise<Pick<Task, "tags">[]> {
  const db = await getDb();
  return db.select<Task[]>(
    `SELECT DISTINCT(tags) FROM task
      WHERE status IN (1, 3)`,
  );
}

export async function selectEndedTags(): Promise<Pick<Task, "tags">[]> {
  const db = await getDb();
  return db.select<Task[]>(
    `SELECT DISTINCT(tags) FROM task
      WHERE status IN (2, 4)`,
  );
}

export async function selectById(id: number): Promise<Task | null> {
  const db = await getDb();
  return db
    .select<Task[]>(
      `SELECT id, title, priority, description, status, pinned, start_at as startAt, due_at as dueAt, end_at as endAt, tags, created_at as createdAt, updated_at as updatedAt FROM task
        WHERE id = ?1`,
      [id],
    )
    .then((res) => res[0] ?? null);
}
