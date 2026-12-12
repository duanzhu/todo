import { Ban, CircleCheck, CircleX } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { EndedStatus, TaskVO } from "@/models/task";

interface TaskStatusDialogProps {
  task: TaskVO | null;
  status: EndedStatus | null;
  pending: boolean;
  error?: string;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function TaskStatusDialog({
  task,
  status,
  pending,
  error,
  onOpenChange,
  onConfirm,
}: TaskStatusDialogProps) {
  const completing = status === 2;

  return (
    <Dialog
      open={task !== null && status !== null}
      onOpenChange={(nextOpen) => {
        if (!pending) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <div
              className={
                completing
                  ? "flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400"
              }
            >
              {completing ? (
                <CircleCheck className="size-4" />
              ) : (
                <Ban className="size-4" />
              )}
            </div>
            <div className="space-y-1">
              <DialogTitle>
                {completing ? "完成任务" : "取消任务"}
              </DialogTitle>
              <DialogDescription>
                {completing
                  ? `确定要将「${task?.title ?? ""}」标记为完成吗？完成后不能改回待办或暂停。`
                  : `确定要取消「${task?.title ?? ""}」吗？取消后不能恢复。`}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {error && (
          <p className="flex items-center gap-1.5 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
            <CircleX className="size-3.5 shrink-0" />
            {error}
          </p>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            返回
          </Button>
          <Button
            variant={completing ? "default" : "destructive"}
            onClick={onConfirm}
            disabled={pending}
          >
            {pending
              ? "处理中..."
              : completing
                ? "确认完成"
                : "确认取消"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
