// src/updater.ts
import { check } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";

let checking = false;

export async function checkForUpdates(silent = true) {
  if (checking) return;
  checking = true;
  try {
    const update = await check();
    if (!update) {
      if (!silent) alert("当前已是最新版本");
      return;
    }
    const ok = confirm(
      `发现新版本 ${update.version}\n\n${update.body ?? ""}\n\n是否立即更新？`,
    );
    if (!ok) return;
    let downloaded = 0;
    let total = 0;
    await update.downloadAndInstall((event) => {
      switch (event.event) {
        case "Started":
          total = event.data.contentLength ?? 0;
          break;
        case "Progress":
          downloaded += event.data.chunkLength ?? 0;
          if (total > 0) {
            console.log(`下载中 ${Math.round((downloaded / total) * 100)}%`);
          }
          break;
        case "Finished":
          console.log("下载完成，开始安装");
          break;
      }
    });
    await relaunch();
  } catch (e) {
    console.error("检查更新失败", e);
    if (!silent) alert("检查更新失败：" + String(e));
  } finally {
    checking = false;
  }
}
