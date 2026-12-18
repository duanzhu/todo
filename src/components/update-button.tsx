import { useEffect, type ReactNode } from "react";
import {
  ArrowDownToLine,
  CircleExclamationPoint,
  LoaderCircle,
} from "lucide-react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import {
  checkForUpdates,
  downloadUpdate,
  installUpdate,
  useUpdaterState,
  type UpdaterState,
} from "@/updater";

type ActiveUpdaterState = Exclude<UpdaterState, { status: "idle" }>;

type ButtonView = {
  title: string;
  ariaLabel: string;
  label: ReactNode;
  className: string;
  busy: boolean;
  /** undefined = 不显示进度条；null = 总大小未知的进度条；number = 百分比 */
  progress?: number | null;
};

function getButtonView(state: ActiveUpdaterState): ButtonView {
  const { version } = state;

  switch (state.status) {
    case "available":
      return {
        title: `发现新版本 v${version}，点击下载更新${
          state.notes ? `\n\n${state.notes}` : ""
        }`,
        ariaLabel: `发现新版本 v${version}，点击下载更新`,
        label: (
          <>
            <ArrowDownToLine className="size-3" />
            <span>v{version}</span>
          </>
        ),
        className:
          "border-primary/25 bg-primary/5 text-primary hover:border-primary/40 hover:bg-primary/10",
        busy: false,
      };

    case "downloading":
      return {
        title:
          state.percent === null
            ? `正在下载新版本 v${version}…`
            : `正在下载新版本 v${version}（${state.percent}%）`,
        ariaLabel:
          state.percent === null
            ? `正在下载新版本 v${version}`
            : `正在下载新版本 v${version}，已完成 ${state.percent}%`,
        label: (
          <span className="tabular-nums">
            {state.percent === null
              ? "下载中…"
              : `下载中 ${state.percent}%`}
          </span>
        ),
        className:
          "cursor-progress border-primary/25 bg-muted/50 text-primary",
        busy: true,
        progress: state.percent,
      };

    case "downloaded":
      return {
        title: `新版本 v${version} 已下载，点击安装并重启应用`,
        ariaLabel: `新版本 v${version} 已下载，点击安装并重启应用`,
        label: <span>安装 v{version}</span>,
        className:
          "border-transparent bg-primary text-primary-foreground shadow-sm hover:bg-primary/90",
        busy: false,
      };

    case "installing":
      return {
        title: `正在安装新版本 v${version}，应用会自动重启`,
        ariaLabel: `正在安装新版本 v${version}`,
        label: (
          <>
            <LoaderCircle className="size-3 animate-spin" />
            <span>安装中</span>
          </>
        ),
        className: "cursor-progress border-primary/25 bg-primary/10 text-primary",
        busy: true,
      };

    case "error":
      return {
        title: `${
          state.phase === "download" ? "下载" : "安装"
        }新版本 v${version} 失败：${state.message}\n点击重试`,
        ariaLabel: `${
          state.phase === "download" ? "下载" : "安装"
        }新版本 v${version} 失败：${state.message}，点击重试`,
        label: (
          <>
            <CircleExclamationPoint className="size-3" />
            <span>{state.phase === "download" ? "重试下载" : "重试安装"}</span>
          </>
        ),
        className:
          "border-destructive/40 bg-destructive/10 text-destructive hover:border-destructive/60 hover:bg-destructive/15",
        busy: false,
      };
  }
}

/**
 * 左下角的更新入口：
 * - 检测到新版本：显示版本号按钮，点击才开始下载
 * - 下载中：按钮变成进度条，显示百分比
 * - 下载完成：变成“安装 vX.Y.Z”，再次点击才安装
 */
export function UpdateButton() {
  const state = useUpdaterState();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void checkForUpdates();
    }, 2000);
    return () => window.clearTimeout(timer);
  }, []);

  if (state.status === "idle") return null;

  const view = getButtonView(state);

  const handleClick = () => {
    if (view.busy) return;

    if (state.status === "available") {
      void downloadUpdate();
    } else if (state.status === "downloaded") {
      void installUpdate();
    } else if (state.status === "error") {
      if (state.phase === "download") {
        void downloadUpdate();
      } else {
        void installUpdate();
      }
    }
  };

  return (
    <div className="mb-2">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        title={view.title}
        aria-label={view.ariaLabel}
        aria-disabled={view.busy || undefined}
        onClick={handleClick}
        className={cn(
          "relative h-7 w-full overflow-hidden rounded-md border px-1 text-[10px] leading-none font-medium shadow-none",
          view.className,
        )}
      >
        {view.progress !== undefined && (
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-y-0 left-0 bg-primary/20",
              view.progress === null
                ? "w-full animate-pulse"
                : "transition-[width] duration-150 ease-out",
            )}
            style={
              view.progress === null || view.progress === undefined
                ? undefined
                : {
                    width: `${Math.min(100, Math.max(0, view.progress))}%`,
                  }
            }
          />
        )}
        <span className="relative flex min-w-0 items-center justify-center gap-1 whitespace-nowrap">
          {view.label}
        </span>
      </Button>
    </div>
  );
}
