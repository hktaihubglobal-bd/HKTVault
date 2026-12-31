#!/usr/bin/env node
import { spawn } from "node:child_process";
import { platform } from "node:os";
import { getDataDir, APP_NAME, APP_VERSION } from "../src/config.mjs";
import { CookieVault } from "../src/crypto-vault.mjs";
import { DomainRateLimiter } from "../src/rate-limiter.mjs";
import { DownloadQueue } from "../src/queue.mjs";
import { createAppServer } from "../src/server.mjs";
import { AppStore } from "../src/store.mjs";
import { ToolManager } from "../src/tools.mjs";

function openBrowser(url) {
  const os = platform();
  if (os === "win32") {
    spawn("cmd", ["/c", "start", "", url], { detached: true, stdio: "ignore", windowsHide: true }).unref();
  } else if (os === "darwin") {
    spawn("open", [url], { detached: true, stdio: "ignore" }).unref();
  } else {
    spawn("xdg-open", [url], { detached: true, stdio: "ignore" }).unref();
  }
}

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || "serve";
  const dataDir = getDataDir();
  const toolManager = new ToolManager(dataDir);

  if (command === "setup") {
    console.log(`[${APP_NAME} v${APP_VERSION}] Checking and installing yt-dlp...`);
    await toolManager.installOrUpdateYtDlp((msg) => console.log(`  -> ${msg}`));
    const st = await toolManager.status();
    if (!st.ffmpeg.available) {
      console.log(`  [!] FFmpeg not detected. Install via: ${st.ffmpegInstallHint}`);
    } else {
      console.log(`  -> FFmpeg ready (${st.ffmpeg.version})`);
    }
    return;
  }

  if (command === "--help" || command === "-h") {
    console.log(`${APP_NAME} v${APP_VERSION}
Usage:
  hktvault            Start Local Web Studio (http://127.0.0.1:4782)
  hktvault setup      Download & verify yt-dlp (SHA-256)
  hktvault --no-open  Start server without opening browser
`);
    return;
  }

  const store = new AppStore(dataDir);
  await store.init();
  const vault = new CookieVault(dataDir);
  const rateLimiter = new DomainRateLimiter(store.getSettings().minDomainDelayMs);
  const queue = new DownloadQueue({ store, toolManager, vault, rateLimiter });

  // Auto-bootstrap yt-dlp on first launch if missing
  const ytdlpStatus = await toolManager.resolveYtDlp();
  if (!ytdlpStatus.available) {
    console.log(`[${APP_NAME}] yt-dlp not found. Downloading & verifying SHA-256...`);
    try {
      await toolManager.installOrUpdateYtDlp((msg) => console.log(`  -> ${msg}`));
    } catch (err) {
      console.warn(`[${APP_NAME}] Auto-setup yt-dlp skipped: ${err.message}`);
    }
  }

  const port = Number(process.env.PORT || 4782);
  const server = createAppServer({ store, toolManager, vault, queue });

  server.listen(port, "127.0.0.1", () => {
    const address = `http://127.0.0.1:${port}`;
    console.log(`${APP_NAME} v${APP_VERSION} Web Studio running at ${address}`);
    if (!args.includes("--no-open")) {
      openBrowser(address);
    }
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
