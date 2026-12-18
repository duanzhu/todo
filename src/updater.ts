// src/updater.ts
import { useSyncExternalStore } from "react";
import { check, type DownloadEvent, type Update } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";

/**
 * 更新流程拆成两步：
 * available --(点击)--> downloading --> downloaded --(点击)--> installing
 * 下载和安装分别调用 Update.download / Update.install，中间可以一直等待用户操作。
 */
export type UpdaterState =
  | { status: "idle" }
  | { status: "available"; version: string; notes?: string }
  | { status: "downloading"; version: string; percent: number | null }
  | { status: "downloaded"; version: string }
  | { status: "installing"; version: string }
  | {
      status: "error";
      version: string;
      phase: "download" | "install";
      message: string;
    };

let state: UpdaterState = { status: "idle" };
let currentUpdate: Update | null = null;
let pendingCheck: Promise<void> | null = null;
const listeners = new Set<() => void>();

function publish(next: UpdaterState) {
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return state;
}

/** 订阅更新状态，状态变化时自动重新渲染。 */
export function useUpdaterState(): UpdaterState {
  return useSyncExternalStore(subscribe, getSnapshot);
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** 启动时静默检查一次更新；有新版本只记录状态，不弹窗、不下载。 */
export async function checkForUpdates(): Promise<void> {
  if (pendingCheck) return pendingCheck;
  if (state.status !== "idle") return;

  pendingCheck = (async () => {
    try {
      const update = await check();
      if (!update) return;

      // 如果之前已经拿到过 Update，先释放它持有的后端资源。
      if (currentUpdate) {
        await currentUpdate.close().catch(() => {});
      }
      currentUpdate = update;
      publish({
        status: "available",
        version: update.version,
        notes: update.body,
      });
    } catch (error) {
      // 启动时的静默检查失败不打扰用户。
      console.error("检查更新失败", error);
    } finally {
      pendingCheck = null;
    }
  })();

  return pendingCheck;
}

/**
 * 点击版本按钮后调用：只下载，不安装。
 * 下载完成后停在 downloaded 状态，等用户再点一次“安装”。
 */
export async function downloadUpdate(): Promise<void> {
  const update = currentUpdate;
  if (!update) return;

  const retryingError = state.status === "error" && state.phase === "download";
  if (state.status !== "available" && !retryingError) return;

  const version = update.version;
  let downloaded = 0;
  let total: number | null = null;
  let lastPercent: number | null = null;

  publish({ status: "downloading", version, percent: null });

  const reportProgress = (force = false) => {
    const percent =
      total !== null && total > 0
        ? Math.min(100, Math.floor((downloaded / total) * 100))
        : null;
    // 只在整数百分比变化时更新状态，避免每个分片都触发一次渲染。
    if (!force && percent === lastPercent) return;
    lastPercent = percent;
    publish({ status: "downloading", version, percent });
  };

  try {
    await update.download((event: DownloadEvent) => {
      switch (event.event) {
        case "Started":
          total = event.data.contentLength ?? null;
          reportProgress(true);
          break;
        case "Progress":
          downloaded += event.data.chunkLength;
          reportProgress();
          break;
        case "Finished":
          // download() 随后就会 resolve，由下面统一切换到“已下载”。
          break;
      }
    });
    publish({ status: "downloaded", version });
  } catch (error) {
    console.error("下载更新失败", error);
    publish({
      status: "error",
      version,
      phase: "download",
      message: getErrorMessage(error),
    });
  }
}

/**
 * 下载完成后，点击“安装”才调用：安装已下载的更新包。
 * Windows 下 install() 会启动安装程序并退出当前进程（安装程序默认会重新启动应用）；
 * macOS / Linux 下安装完成后需要 relaunch。
 */
export async function installUpdate(): Promise<void> {
  const update = currentUpdate;
  if (!update) return;

  const retryingError = state.status === "error" && state.phase === "install";
  if (state.status !== "downloaded" && !retryingError) return;

  const version = update.version;
  publish({ status: "installing", version });

  try {
    await update.install();
    await relaunch();
  } catch (error) {
    console.error("安装更新失败", error);
    publish({
      status: "error",
      version,
      phase: "install",
      message: getErrorMessage(error),
    });
  }
}
