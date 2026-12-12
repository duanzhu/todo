export type Priority = 0 | 1 | 2 | 3;
export type Status = 1 | 2 | 3 | 4;
export type EndedStatus = 2 | 4;

export interface TaskVO {
  id: number; // 自增id
  title: string; // 标题
  priority: Priority; // 优先级(p0,p1,p2,p3)
  description: string | null; // 详情
  status: Status; // 状态(1-待办 2-完成 3-暂停 4-取消)
  pinned: boolean; // 是否置顶
  startAt: string | null; // 开始时间yyyy-MM-dd
  dueAt: string | null; // 截止时间yyyy-MM-dd
  endAt: string | null; // 结束时间yyyy-MM-dd
  tags: string | null; // 标签
  createdAt: string; // yyyy-MM-dd HH:mm:ss
  updatedAt: string; // yyyy-MM-dd HH:mm:ss
}

export interface CreateTaskInput {
  title: string; // 标题
  priority: string | null; // 优先级(p0,p1,p2,p3)
  description: string; // 详情
  startAt: string; // 开始时间yyyy-MM-dd
  dueAt: string; // 截止时间yyyy-MM-dd
  tags: string[]; // 标签
}

export interface UpdateTaskInput extends CreateTaskInput {
  id: number;
}

export interface TodoFilter {
  title: string;
  priority: string | null;
  status: string | null;
  tags: string[];
}

export interface EndedFilter {
  title: string;
  priority: string | null;
  status: string | null;
  tags: string[];
  startTime: string | null;
  endTime: string | null;
}
