import { useEffect, useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { CalendarPlus, CircleX, Pencil, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { add, edit } from "@/services/todo.service";
import type { CreateTaskInput, TaskVO } from "@/models/task";
import { canModifyTask, parseTags } from "@/lib/task-utils";

const initialForm: CreateTaskInput = {
  title: "",
  priority: "2",
  description: "",
  startAt: "",
  dueAt: "",
  tags: [],
};

function toForm(task: TaskVO | null): CreateTaskInput {
  if (!task) {
    return { ...initialForm, tags: [] };
  }
  return {
    title: task.title,
    priority: String(task.priority),
    description: task.description ?? "",
    startAt: task.startAt ?? "",
    dueAt: task.dueAt ?? "",
    tags: parseTags(task.tags),
  };
}

function normalizeTag(value: string): string {
  return value.trim().toLocaleLowerCase();
}

interface TaskFormDialogProps {
  open: boolean;
  task: TaskVO | null;
  tagOptions: string[];
  onOpenChange: (open: boolean) => void;
  onSaved?: (mode: "create" | "edit") => void;
}

export function TaskFormDialog({
  open,
  task,
  tagOptions,
  onOpenChange,
  onSaved,
}: TaskFormDialogProps) {
  const editing = task !== null;
  const editable = !task || canModifyTask(task);
  const [form, setForm] = useState<CreateTaskInput>(() => toForm(task));
  const [errorMessage, setErrorMessage] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [customTags, setCustomTags] = useState<string[]>([]);
  const [tagError, setTagError] = useState("");

  const availableTags = useMemo(
    () =>
      [...new Set([...tagOptions, ...customTags])].sort((a, b) =>
        a.localeCompare(b),
      ),
    [tagOptions, customTags],
  );

  const { mutate: save, isPending } = useMutation({
    mutationFn: async (input: CreateTaskInput) => {
      if (task) {
        if (!canModifyTask(task)) {
          throw new Error("已完成或已取消的任务不可修改");
        }
        const ok = await edit({ id: task.id, ...input });
        if (!ok) {
          throw new Error("更新任务失败");
        }
        return;
      }
      const ok = await add(input);
      if (!ok) {
        throw new Error("新增任务失败");
      }
    },
    onSuccess: () => {
      onOpenChange(false);
      onSaved?.(task ? "edit" : "create");
    },
    onError: (error) => {
      setErrorMessage(
        error instanceof Error ? error.message : "保存失败，请稍后重试",
      );
    },
  });

  useEffect(() => {
    if (open) {
      const nextForm = toForm(task);
      const optionKeys = new Set(tagOptions.map(normalizeTag));
      setForm(nextForm);
      setCustomTags(
        nextForm.tags.filter((tag) => !optionKeys.has(normalizeTag(tag))),
      );
      setTagInput("");
      setTagError("");
      setErrorMessage("");
    }
  }, [open, task]);

  const addTag = (rawValue = tagInput) => {
    const raw = rawValue.trim();
    if (!raw) {
      return;
    }
    if (raw.includes(",")) {
      setTagError("标签不能包含英文逗号");
      return;
    }
    const existing = availableTags.find(
      (tag) => normalizeTag(tag) === normalizeTag(raw),
    );
    const tag = existing ?? raw;
    if (!existing) {
      setCustomTags((previous) =>
        previous.some((item) => normalizeTag(item) === normalizeTag(tag))
          ? previous
          : [...previous, tag],
      );
    }
    setForm((previous) =>
      previous.tags.some((item) => normalizeTag(item) === normalizeTag(tag))
        ? previous
        : { ...previous, tags: [...previous.tags, tag] },
    );
    setTagInput("");
    setTagError("");
  };

  const submit = () => {
    if (!form.title.trim()) {
      setErrorMessage("请填写任务标题");
      return;
    }
    if (!editable) {
      setErrorMessage("已完成或已取消的任务不可修改");
      return;
    }
    setErrorMessage("");
    save({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
    });
  };

  const tagDraft = tagInput.trim();
  const exactExistingTag = availableTags.find(
    (tag) => normalizeTag(tag) === normalizeTag(tagDraft),
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!isPending) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-[34rem]">
        <DialogHeader className="border-b bg-muted/30 px-5 py-4">
          <div className="flex items-start gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              {editing ? (
                <Pencil className="size-4" />
              ) : (
                <CalendarPlus className="size-4" />
              )}
            </div>
            <div className="space-y-1">
              <DialogTitle>{editing ? "编辑任务" : "新增任务"}</DialogTitle>
              <DialogDescription>
                {editing
                  ? "仅待办或暂停中的任务可以修改。"
                  : "填写任务信息，创建后会出现在「待办任务」中。"}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 px-5 py-4">
          <Field className="gap-1.5">
            <FieldLabel htmlFor="task-form-title" className="text-xs">
              标题 <span className="text-destructive">*</span>
            </FieldLabel>
            <Input
              id="task-form-title"
              value={form.title}
              onChange={(event) =>
                setForm({ ...form, title: event.target.value })
              }
              placeholder="请输入任务标题"
              className="h-9"
              required
              aria-required
              autoFocus
            />
          </Field>

          <div className="grid grid-cols-3 gap-3">
            <Field className="gap-1.5">
              <FieldLabel className="text-xs">优先级</FieldLabel>
              <Select
                value={form.priority ?? "2"}
                onValueChange={(value) =>
                  setForm({ ...form, priority: value })
                }
              >
                <SelectTrigger className="h-9 w-full text-xs">
                  <SelectValue>{`P${form.priority ?? "2"}`}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">P0</SelectItem>
                  <SelectItem value="1">P1</SelectItem>
                  <SelectItem value="2">P2</SelectItem>
                  <SelectItem value="3">P3</SelectItem>
                </SelectContent>
              </Select>
            </Field>

            <Field className="gap-1.5">
              <FieldLabel htmlFor="task-form-start" className="text-xs">
                开始时间
              </FieldLabel>
              <Input
                id="task-form-start"
                type="date"
                value={form.startAt}
                onChange={(event) =>
                  setForm({ ...form, startAt: event.target.value })
                }
                className="h-9 px-2 text-xs"
              />
            </Field>

            <Field className="gap-1.5">
              <FieldLabel htmlFor="task-form-due" className="text-xs">
                截止时间
              </FieldLabel>
              <Input
                id="task-form-due"
                type="date"
                value={form.dueAt}
                onChange={(event) =>
                  setForm({ ...form, dueAt: event.target.value })
                }
                className="h-9 px-2 text-xs"
              />
            </Field>
          </div>

          <Field className="gap-1.5">
            <FieldLabel htmlFor="task-form-description" className="text-xs">
              描述
            </FieldLabel>
            <Textarea
              id="task-form-description"
              value={form.description}
              onChange={(event) =>
                setForm({ ...form, description: event.target.value })
              }
              placeholder="补充任务的详细说明"
              className="min-h-24"
            />
          </Field>

          <Field className="gap-1.5">
            <FieldLabel className="text-xs">标签</FieldLabel>
            <Combobox
              multiple
              value={form.tags}
              onValueChange={(value) => {
                setForm((previous) => ({ ...previous, tags: value }));
                setTagInput("");
                setTagError("");
              }}
              items={availableTags}
              inputValue={tagInput}
              onInputValueChange={(value) => {
                setTagInput(value);
                if (tagError) {
                  setTagError("");
                }
              }}
            >
              <ComboboxChips>
                <ComboboxValue>
                  {form.tags.map((item) => (
                    <ComboboxChip key={item}>{item}</ComboboxChip>
                  ))}
                </ComboboxValue>
                <ComboboxChipsInput
                  placeholder="选择或输入标签"
                  onKeyDownCapture={(event) => {
                    if (event.nativeEvent.isComposing) {
                      return;
                    }
                    if (event.key === "Enter") {
                      event.preventDefault();
                      event.stopPropagation();
                      addTag(event.currentTarget.value);
                    }
                  }}
                />
                {tagDraft && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="ml-auto text-muted-foreground hover:text-foreground"
                    title="添加当前标签"
                    aria-label="添加当前标签"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => addTag()}
                  >
                    <Plus />
                  </Button>
                )}
              </ComboboxChips>
              <ComboboxContent>
                <ComboboxEmpty>无标签</ComboboxEmpty>
                <ComboboxList>
                  {(item) => (
                    <ComboboxItem key={item} value={item}>
                      {item}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
            <p className="text-[10px] leading-relaxed text-muted-foreground">
              {tagDraft
                ? exactExistingTag
                  ? `将选中已有标签「${exactExistingTag}」`
                  : `按 Enter 或点击 + 添加新标签「${tagDraft}」`
                : "输入标签后按 Enter 或点击 + 添加，已有同名标签会直接选中。"}
            </p>
            {tagError && (
              <p className="text-[10px] text-destructive">{tagError}</p>
            )}
          </Field>

          {errorMessage && (
            <p className="flex items-center gap-1.5 rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
              <CircleX className="size-3.5 shrink-0" />
              {errorMessage}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t bg-muted/30 px-5 py-3">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
          >
            取消
          </Button>
          <Button
            onClick={submit}
            disabled={isPending || !form.title.trim() || !editable}
          >
            {isPending ? "保存中..." : editing ? "保存修改" : "确认添加"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
