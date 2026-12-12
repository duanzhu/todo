import { CalendarRange, RotateCcw, Search } from "lucide-react";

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
import type { EndedFilter } from "@/models/task";
import { createDefaultEndedFilter } from "@/lib/task-utils";

const ALL = "all";

const PRIORITY_LABELS: Record<string, string> = {
  "0": "P0",
  "1": "P1",
  "2": "P2",
  "3": "P3",
};

const STATUS_LABELS: Record<string, string> = {
  "2": "完成",
  "4": "取消",
};

interface CompletedFilterBarProps {
  filters: EndedFilter;
  tagOptions: string[];
  onFiltersChange: (filters: EndedFilter) => void;
  onReset: () => void;
}

export function CompletedFilterBar({
  filters,
  tagOptions,
  onFiltersChange,
  onReset,
}: CompletedFilterBarProps) {
  const defaultFilter = createDefaultEndedFilter();
  const hasFilters =
    filters.title.trim() !== "" ||
    filters.priority !== null ||
    filters.status !== null ||
    filters.tags.length > 0 ||
    filters.startTime !== defaultFilter.startTime ||
    filters.endTime !== defaultFilter.endTime;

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
          <CalendarRange className="size-3.5" />
          结束时间
        </div>
        <Button
          variant="ghost"
          size="icon-xs"
          className="text-muted-foreground"
          disabled={!hasFilters}
          onClick={onReset}
          title="恢复最近 7 天"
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
            <SelectItem value="2">完成</SelectItem>
            <SelectItem value="4">取消</SelectItem>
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

        <div className="col-span-3 grid grid-cols-[1fr_auto_1fr] items-center gap-1.5">
          <Input
            type="date"
            aria-label="结束时间起始日期"
            title="结束时间起始日期"
            value={filters.startTime ?? ""}
            onChange={(event) =>
              onFiltersChange({ ...filters, startTime: event.target.value })
            }
            className="h-8 px-2 text-xs"
          />
          <span className="text-[10px] text-muted-foreground">至</span>
          <Input
            type="date"
            aria-label="结束时间结束日期"
            title="结束时间结束日期"
            value={filters.endTime ?? ""}
            onChange={(event) =>
              onFiltersChange({ ...filters, endTime: event.target.value })
            }
            className="h-8 px-2 text-xs"
          />
        </div>
      </div>
    </div>
  );
}
