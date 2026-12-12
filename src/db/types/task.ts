export interface Task {
  id: number; // 自增id
  title: string; // 标题
  priority: number; // 优先级(p0,p1,p2,p3)
  description: string | null; // 详情
  status: number; // 状态(1-待办 2-完成 3-暂停 4-取消)
  pinned: number; // 是否置顶
  startAt: string | null; // 开始时间yyyy-MM-dd
  dueAt: string | null; // 截止时间yyyy-MM-dd
  endAt: string | null; // 结束时间yyyy-MM-dd
  tags: string | null; // 标签
  createdAt: string; // 本地时间 yyyy-MM-ddTHH:mm:ss
  updatedAt: string; // 本地时间 yyyy-MM-ddTHH:mm:ss
}

export type TaskInsertParams = Omit<Task, "id" | "status" | "pinned" | "endAt">;

export type TaskUpdateParams = Omit<
  Task,
  "status" | "pinned" | "endAt" | "createdAt"
>;

export interface StatusUpdateParams {
  id: number;
  status: number;
  pinned: number;
  endAt: string | null;
  updatedAt: string;
}

export interface PinnedUpdateParams {
  id: number;
  pinned: number;
  updatedAt: string;
}

export interface TaskTodoQuery {
  title: string | null;
  priority: number | null;
  status: number[];
}

export interface TaskEndedQuery {
  title: string | null;
  priority: number | null;
  status: number[];
  startTime: string;
  endTime: string;
}
