import Database from "@tauri-apps/plugin-sql";

export const DB_URL = "sqlite:app.db";

let db: Promise<Database> | null = null;

export function getDb(): Promise<Database> {
  if (db) {
    return db;
  }
  db = Database.load(DB_URL).catch((err) => {
    db = null;
    throw err;
  });
  return db;
}

export const placeholders = (n: number): string => {
  return n > 0 ? Array.from({ length: n }, () => "?").join(", ") : "";
};

export const likeValue = (s: string | null): string | null => {
  return s ? `%${s.replace(/[\\%_]/g, (c) => "\\" + c)}%` : null;
};

export interface Cond {
  enabled: boolean;
  sql: string;
  values?: readonly unknown[];
}

export interface WhereClause {
  where: string;
  params: unknown[];
}

export const when = (
  enabled: boolean,
  sql: string,
  ...values: unknown[]
): Cond => ({ enabled, sql, values });

export function buildWhere(conds: Cond[]): WhereClause {
  const active = conds.filter((c) => c.enabled && c.sql.trim() !== "");
  if (active.length === 0) {
    return { where: "", params: [] };
  }
  return {
    where: "WHERE " + active.map((c) => `(${c.sql.trim()})`).join("\n  AND "),
    params: active.flatMap((c) => c.values ?? []),
  };
}
