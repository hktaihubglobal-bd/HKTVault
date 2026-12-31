import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { chmod, mkdir, rename, rm, writeFile } from "node:fs/promises";
import { arch, platform } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const YTDLP_RELEASES = "https://github.com/yt-dlp/yt-dlp/releases";

function exeSuffix() {
  return platform() === "win32" ? ".exe" : "";
}

export function getYtDlpAssetName() {
  const os = platform();
  if (os === "win32") return "yt-dlp.exe";
  if (os === "darwin") return "yt-dlp_macos";
  if (os === "linux") return arch() === "arm64" ? "yt-dlp_linux_aarch64" : "yt-dlp_linux";
  return "yt-dlp";
}

async function probeBinary(cmd, args = ["--version"]) {
  try {
    const { stdout } = await execFileAsync(cmd, args, { timeout: 10_000, windowsHide: true });
    const firstLine = stdout.trim().split(/\r?\n/)[0] || "detected";
    return { available: true, path: cmd, version: firstLine };
  } catch {
    return { available: false, path: null, version: null };
  }
}

export class ToolManager {
  constructor(dataDir) {
    this.binDir = join(dataDir, "bin");
  }

  localYtDlpPath() {
    return join(this.binDir, `yt-dlp${exeSuffix()}`);
  }

  async resolveYtDlp() {
    const local = await probeBinary(this.localYtDlpPath(), ["--version"]);
    if (local.available) return { ...local, source: "local" };
    const system = await probeBinary("yt-dlp", ["--version"]);
    if (system.available) return { ...system, source: "system" };
    return { available: false, path: null, version: null, source: null };
  }

  async resolveFfmpeg() {
    const local = await probeBinary(join(this.binDir, `ffmpeg${exeSuffix()}`), ["-version"]);
    if (local.available) return { ...local, source: "local" };
    const system = await probeBinary("ffmpeg", ["-version"]);
    if (system.available) return { ...system, source: "system" };
    return { available: false, path: null, version: null, source: null };
  }

  async status() {
    const [ytdlp, ffmpeg] = await Promise.all([this.resolveYtDlp(), this.resolveFfmpeg()]);
    return {
      ytdlp,
      ffmpeg,
      platform: platform(),
      arch: arch(),
      ffmpegInstallHint:
        platform() === "win32"
          ? "winget install Gyan.FFmpeg"
          : platform() === "darwin"
            ? "brew install ffmpeg"
            : "sudo apt install ffmpeg",
    };
  }

  /**
   * Downloads the latest official yt-dlp binary from GitHub Releases
   * and verifies its SHA-256 against yt-dlp's published SHA2-256SUMS.
   */
  async installOrUpdateYtDlp(onProgress) {
    const asset = getYtDlpAssetName();
    onProgress?.("Checking latest yt-dlp release...");

    const sumsRes = await fetch(`${YTDLP_RELEASES}/latest/download/SHA2-256SUMS`, {
      headers: { "User-Agent": "HKTVault/1.0" },
    });
    if (!sumsRes.ok) {
      throw new Error(`Cannot fetch yt-dlp checksums (HTTP ${sumsRes.status})`);
    }
    const sumsText = await sumsRes.text();
    const expectedHash = sumsText
      .split(/\r?\n/)
      .map((line) => line.trim().split(/\s+/))
      .find((parts) => parts.length >= 2 && parts[1].replace(/^\*/, "") === asset)?.[0]
      ?.toLowerCase();

    if (!expectedHash || !/^[0-9a-f]{64}$/.test(expectedHash)) {
      throw new Error(`Could not find valid SHA-256 checksum for ${asset}`);
    }

    onProgress?.(`Downloading ${asset}...`);
    const binRes = await fetch(`${YTDLP_RELEASES}/latest/download/${asset}`, {
      headers: { "User-Agent": "HKTVault/1.0" },
    });
    if (!binRes.ok) {
      throw new Error(`Failed to download ${asset} (HTTP ${binRes.status})`);
    }

    const bytes = Buffer.from(await binRes.arrayBuffer());
    const actualHash = createHash("sha256").update(bytes).digest("hex").toLowerCase();
    if (actualHash !== expectedHash) {
      throw new Error(`SHA-256 mismatch for ${asset}: expected ${expectedHash}, got ${actualHash}`);
    }

    await mkdir(this.binDir, { recursive: true });
    const target = this.localYtDlpPath();
    const tmp = `${target}.tmp`;
    await writeFile(tmp, bytes);
    if (platform() !== "win32") {
      await chmod(tmp, 0o755);
    }
    await rename(tmp, target);

    const check = await probeBinary(target, ["--version"]);
    if (!check.available) {
      await rm(target, { force: true });
      throw new Error("Downloaded yt-dlp binary failed to execute");
    }
    onProgress?.(`yt-dlp ${check.version} verified and ready`);
    return check;
  }
}
