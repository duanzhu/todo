import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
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
import type { TodoFilter } from "@/models/task";

const ALL = "all";

const PRIORITY_LABELS: Record<string, string> = {
  "0": "P0",
  "1": "P1",
  "2": "P2",
  "3": "P3",
};

const STATUS_LABELS: Record<string, string> = {
  "1": "待办",
  "3": "暂停",
};

interface TaskFilterBarProps {
  filters: TodoFilter;
  tagOptions: string[];
  onFiltersChange: (filters: TodoFilter) => void;
  onReset: () => void;
}

export function TaskFilterBar({
  filters,
  tagOptions,
  onFiltersChange,
  onReset,
}: TaskFilterBarProps) {
  const hasFilters =
    filters.title.trim() !== "" ||
    filters.priority !== null ||
    filters.status !== null ||
    filters.tags.length > 0;

  const priorityLabel =
    filters.priority === null
      ? "全部优先级"
      : (PRIORITY_LABELS[filters.priority] ?? "全部优先级");
  const statusLabel =
    filters.status === null
      ? "全部状态"
      : (STATUS_LABELS[filters.status] ?? "全部状态");

  return (
    <div className="rounded-lg border bg-card p-2 shadow-xs">
      <div className="mb-1.5 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
          <SlidersHorizontal className="size-3.5" />
          筛选
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          className="text-muted-foreground"
          disabled={!hasFilters}
          onClick={onReset}
          title="清空筛选条件"
        >
          <RotateCcw />
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        <div className="relative col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="搜索标题"
            aria-label="按标题筛选"
            value={filters.title}
            onChange={(event) =>
              onFiltersChange({ ...filters, title: event.target.value })
            }
            className="h-8 pl-7 text-xs"
          />
        </div>

        <Select
          value={filters.priority ?? ALL}
          onValueChange={(value) =>
            onFiltersChange({
              ...filters,
              priority: value === ALL ? null : value,
            })
          }
        >
          <SelectTrigger
            aria-label="按优先级筛选"
            className="h-8 w-full text-xs"
          >
            <SelectValue>{priorityLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>全部优先级</SelectItem>
            <SelectItem value="0">P0</SelectItem>
            <SelectItem value="1">P1</SelectItem>
            <SelectItem value="2">P2</SelectItem>
            <SelectItem value="3">P3</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.status ?? ALL}
          onValueChange={(value) =>
            onFiltersChange({
              ...filters,
              status: value === ALL ? null : value,
            })
          }
        >
          <SelectTrigger aria-label="按状态筛选" className="h-8 w-full text-xs">
            <SelectValue>{statusLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>全部状态</SelectItem>
            <SelectItem value="1">待办</SelectItem>
            <SelectItem value="3">暂停</SelectItem>
          </SelectContent>
        </Select>

        <div className="col-span-2">
          <Combobox
            multiple
            value={filters.tags}
            onValueChange={(value) =>
              onFiltersChange({ ...filters, tags: value })
            }
            items={tagOptions}
          >
            <ComboboxChips className="min-h-8">
              <ComboboxValue>
                {filters.tags.map((item) => (
                  <ComboboxChip key={item}>{item}</ComboboxChip>
                ))}
              </ComboboxValue>
              <ComboboxChipsInput
                placeholder="标签"
                aria-label="按标签筛选"
                className="text-xs"
              />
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
        </div>
      </div>
    </div>
  );
}
