import { spawn, execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { EventEmitter } from "node:events";
import { mkdir } from "node:fs/promises";
import { join, parse } from "node:path";
import { promisify } from "node:util";
import { normalizeBrowserName, sanitizeHttpUrl } from "./analyzer.mjs";
import { downloadSuno, isSunoUrl } from "./suno.mjs";

const execFileAsync = promisify(execFile);

function buildFormatSelector(quality, audioOnly, hasFfmpeg) {
  if (audioOnly) return "bestaudio/best";
  if (!hasFfmpeg) {
    // Without FFmpeg, yt-dlp cannot merge separate video+audio streams;
    // pick a single pre-muxed MP4 stream so the output file is always playable.
    const height = parseInt(String(quality), 10);
    if (Number.isFinite(height) && height > 0) {
      return `best[height<=${height}][ext=mp4]/best[height<=${height}]/best[ext=mp4]/best`;
    }
    return "best[ext=mp4]/best";
  }
  if (!quality || quality === "best") {
    return "bestvideo[ext=mp4]+bestaudio[ext=m4a]/bestvideo+bestaudio/best";
  }
  const height = parseInt(String(quality), 10);
  if (Number.isFinite(height) && height > 0) {
    return `bestvideo[height<=${height}][ext=mp4]+bestaudio[ext=m4a]/bestvideo[height<=${height}]+bestaudio/best[height<=${height}]/best`;
  }
  return "bestvideo+bestaudio/best";
}

export class DownloadQueue extends EventEmitter {
  constructor({ store, toolManager, vault, rateLimiter }) {
    super();
    this.store = store;
    this.toolManager = toolManager;
    this.vault = vault;
    this.rateLimiter = rateLimiter;
    this.activeProcesses = new Map();
    this.running = 0;
  }

  async enqueue(payload) {
    const settings = this.store.getSettings();
    const safeUrl = sanitizeHttpUrl(payload.url);
    const now = new Date().toISOString();
    const job = {
      id: randomUUID(),
      url: safeUrl,
      title: String(payload.title || safeUrl),
      status: "queued",
      stage: "queued",
      progress: 0,
      speed: null,
      eta: null,
      outputPath: null,
      error: null,
      options: {
        outputDir: payload.outputDir || settings.outputDir,
        quality: payload.quality || settings.defaultQuality || "best",
        audioOnly: Boolean(payload.audioOnly),
        downloadSubtitles: Boolean(payload.downloadSubtitles),
        embedSubtitles: Boolean(payload.embedSubtitles),
        subtitleLangs: payload.subtitleLangs || "vi,en",
        trimStart: Number(payload.trimStart) || 0,
        trimEnd: Number(payload.trimEnd) || 0,
        toGif: Boolean(payload.toGif),
        splitSeconds: Number(payload.splitSeconds) || 0,
        browser: normalizeBrowserName(payload.browser),
        useVaultCookies: Boolean(payload.useVaultCookies),
        namingTemplate: payload.namingTemplate || settings.namingTemplate,
      },
      createdAt: now,
      updatedAt: now,
    };
    await this.store.upsertJob(job);
    this.emit("job:created", job);
    this.pump();
    return job;
  }

  async cancel(id) {
    const job = this.store.getJob(id);
    if (!job) throw new Error("Job not found");
    const proc = this.activeProcesses.get(id);
    if (proc) {
      proc.kill("SIGTERM");
      this.activeProcesses.delete(id);
    }
    job.status = "cancelled";
    job.stage = "cancelled";
    job.updatedAt = new Date().toISOString();
    await this.store.upsertJob(job);
    this.emit("job:updated", job);
    return job;
  }

  async retry(id) {
    const job = this.store.getJob(id);
    if (!job) throw new Error("Job not found");
    job.status = "queued";
    job.stage = "queued";
    job.progress = 0;
    job.error = null;
    job.speed = null;
    job.eta = null;
    job.updatedAt = new Date().toISOString();
    await this.store.upsertJob(job);
    this.emit("job:updated", job);
    this.pump();
    return job;
  }

  pump() {
    const settings = this.store.getSettings();
    const maxConcurrency = Math.max(1, Math.min(8, Number(settings.concurrency) || 3));
    const queued = this.store
      .listJobs()
      .filter((j) => j.status === "queued")
      .reverse();

    while (this.running < maxConcurrency && queued.length > 0) {
      const nextJob = queued.shift();
      this.running++;
      this.runJob(nextJob)
        .catch(() => {})
        .finally(() => {
          this.running--;
          this.pump();
        });
    }
  }

  async runJob(job) {
    const update = async (patch) => {
      Object.assign(job, patch, { updatedAt: new Date().toISOString() });
      await this.store.upsertJob(job);
      this.emit("job:updated", job);
    };

    try {
      const ytdlp = await this.toolManager.resolveYtDlp();
      if (!ytdlp.available) {
        throw new Error("yt-dlp is not installed. Run Setup in Tools tab first.");
      }

      const settings = this.store.getSettings();
      this.rateLimiter.setMinDelay(settings.minDomainDelayMs);
      await update({ status: "downloading", stage: "rate-limit-wait" });
      await this.rateLimiter.acquire(job.url);

      if (job.status === "cancelled") return;

      const outDir = job.options.outputDir || settings.outputDir;
      await mkdir(outDir, { recursive: true });

      if (isSunoUrl(job.url)) {
        await update({ status: "downloading", stage: "downloading" });
        const ffmpeg = await this.toolManager.resolveFfmpeg();
        const finalFile = await downloadSuno({
          url: job.url,
          outputDir: outDir,
          audioOnly: job.options.audioOnly,
          onProgress: (p) => {
            job.progress = p.progress;
            job.speed = p.speed;
            job.eta = p.eta;
            this.emit("job:progress", { id: job.id, ...p });
          },
        });
        let outputPath = finalFile;
        if (outputPath && ffmpeg.available && (job.options.trimStart > 0 || job.options.trimEnd > 0 || job.options.toGif || job.options.splitSeconds > 0)) {
          await update({ status: "postprocessing", stage: "postprocessing", progress: 99 });
          outputPath = await this.runPostProcess(ffmpeg.path, outputPath, job.options);
        }
        await update({
          status: "completed",
          stage: "completed",
          progress: 100,
          speed: null,
          eta: "00:00",
          outputPath,
        });
        await this.store.addHistory({
          id: job.id,
          url: job.url,
          title: job.title,
          outputPath,
          completedAt: new Date().toISOString(),
        });
        this.emit("job:completed", job);
        return;
      }

      const executeWithCookiePath = async (cookiePath) => {
        const ffmpeg = await this.toolManager.resolveFfmpeg();
        const args = [
          "--newline",
          "--no-warnings",
          "-f",
          buildFormatSelector(job.options.quality, job.options.audioOnly, ffmpeg.available),
          "-o",
          join(outDir, job.options.namingTemplate || "%(title).120B [%(id)s].%(ext)s"),
          "--print",
          "after_move:filepath",
        ];

        if (ffmpeg.available && ffmpeg.path !== "ffmpeg") {
          args.push("--ffmpeg-location", ffmpeg.path);
        }

        if (job.options.audioOnly) {
          args.push("-x", "--audio-format", "mp3", "--audio-quality", "0");
        } else {
          args.push("--merge-output-format", "mp4");
        }

        if (job.options.downloadSubtitles) {
          args.push("--write-subs", "--write-auto-subs", "--sub-langs", job.options.subtitleLangs || "vi,en");
          if (job.options.embedSubtitles && !job.options.audioOnly) {
            args.push("--embed-subs");
          }
        }

        if (cookiePath) {
          args.push("--cookies", cookiePath);
        } else if (job.options.browser) {
          args.push("--cookies-from-browser", job.options.browser);
        }

        args.push("--", job.url);

        await update({ status: "downloading", stage: "downloading" });

        const finalFile = await new Promise((resolve, reject) => {
          const child = spawn(ytdlp.path, args, { windowsHide: true });
          this.activeProcesses.set(job.id, child);
          let capturedPath = null;
          let stderrBuf = "";

          const handleLine = (line) => {
            const trimmed = line.trim();
            if (!trimmed) return;
            const progMatch = trimmed.match(
              /\[download\]\s+(\d+(?:\.\d+)?)%.*?at\s+(\S+)\s+ETA\s+(\S+)/
            );
            if (progMatch) {
              job.progress = Math.min(99, parseFloat(progMatch[1]));
              job.speed = progMatch[2];
              job.eta = progMatch[3];
              this.emit("job:progress", {
                id: job.id,
                progress: job.progress,
                speed: job.speed,
                eta: job.eta,
              });
              return;
            }
            if (!trimmed.startsWith("[") && (trimmed.includes(":\\") || trimmed.startsWith("/"))) {
              capturedPath = trimmed;
            }
          };

          let stdoutRemainder = "";
          child.stdout.on("data", (chunk) => {
            stdoutRemainder += chunk.toString("utf8");
            const lines = stdoutRemainder.split(/\r?\n/);
            stdoutRemainder = lines.pop() || "";
            lines.forEach(handleLine);
          });

          child.stderr.on("data", (chunk) => {
            stderrBuf += chunk.toString("utf8");
          });

          child.on("error", (err) => {
            this.activeProcesses.delete(job.id);
            reject(err);
          });

          child.on("close", (code) => {
            this.activeProcesses.delete(job.id);
            if (stdoutRemainder) handleLine(stdoutRemainder);
            if (job.status === "cancelled") {
              reject(new Error("Cancelled by user"));
            } else if (code !== 0) {
              reject(new Error(stderrBuf.trim().split(/\r?\n/).slice(-3).join(" | ") || `yt-dlp exited with ${code}`));
            } else {
              resolve(capturedPath);
            }
          });
        });

        return { finalFile, ffmpeg };
      };

      const { finalFile, ffmpeg } = job.options.useVaultCookies && (await this.vault.exists())
        ? await this.vault.withTemporaryCookieFile("", executeWithCookiePath)
        : await executeWithCookiePath(null);

      let outputPath = finalFile;

      // Optional FFmpeg post-processing (Trim / GIF / Split)
      if (outputPath && ffmpeg.available && (job.options.trimStart > 0 || job.options.trimEnd > 0 || job.options.toGif || job.options.splitSeconds > 0)) {
        await update({ status: "postprocessing", stage: "postprocessing", progress: 99 });
        outputPath = await this.runPostProcess(ffmpeg.path, outputPath, job.options);
      }

      await update({
        status: "completed",
        stage: "completed",
        progress: 100,
        speed: null,
        eta: "00:00",
        outputPath,
      });

      await this.store.addHistory({
        id: job.id,
        url: job.url,
        title: job.title,
        outputPath,
        completedAt: new Date().toISOString(),
      });
      this.emit("job:completed", job);
    } catch (err) {
      if (job.status === "cancelled") return;
      await update({
        status: "failed",
        stage: "failed",
        error: err.message || String(err),
        speed: null,
        eta: null,
      });
      this.emit("job:failed", job);
    }
  }

  async runPostProcess(ffmpegPath, inputPath, options) {
    const parsed = parse(inputPath);
    let currentPath = inputPath;

    if (options.trimStart > 0 || options.trimEnd > 0) {
      const trimmedPath = join(parsed.dir, `${parsed.name}.trimmed${parsed.ext}`);
      const ffArgs = ["-y", "-ss", String(options.trimStart)];
      if (options.trimEnd > options.trimStart) {
        ffArgs.push("-to", String(options.trimEnd));
      }
      ffArgs.push("-i", currentPath, "-c", "copy", trimmedPath);
      await execFileAsync(ffmpegPath, ffArgs, { windowsHide: true });
      currentPath = trimmedPath;
    }

    if (options.toGif) {
      const gifPath = join(parsed.dir, `${parsed.name}.gif`);
      await execFileAsync(
        ffmpegPath,
        [
          "-y",
          "-i",
          currentPath,
          "-vf",
          "fps=15,scale=640:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse",
          "-loop",
          "0",
          gifPath,
        ],
        { windowsHide: true }
      );
      currentPath = gifPath;
    }

    if (options.splitSeconds > 0 && !options.toGif) {
      const segPattern = join(parsed.dir, `${parsed.name}.part%03d${parsed.ext}`);
      await execFileAsync(
        ffmpegPath,
        [
          "-y",
          "-i",
          currentPath,
          "-c",
          "copy",
          "-map",
          "0",
          "-segment_time",
          String(options.splitSeconds),
          "-f",
          "segment",
          "-reset_timestamps",
          "1",
          segPattern,
        ],
        { windowsHide: true }
      );
    }

    return currentPath;
  }
}
