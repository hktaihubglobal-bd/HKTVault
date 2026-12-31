import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { dirname, join } from "node:path";
import { getDefaultSettings } from "./config.mjs";

/**
 * Atomic JSON store with in-process write serialization.
 * Zero native dependencies (avoids C++ SQLite build failures across OSes).
 */
export class AppStore {
  constructor(dataDir) {
    this.filePath = join(dataDir, "state.json");
    this.writeChain = Promise.resolve();
    this.state = {
      settings: getDefaultSettings(),
      jobs: [],
      history: [],
      presets: [],
    };
  }

  async init() {
    try {
      const raw = await readFile(this.filePath, "utf8");
      const parsed = JSON.parse(raw);
      this.state = {
        settings: { ...getDefaultSettings(), ...(parsed.settings || {}) },
        jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
        history: Array.isArray(parsed.history) ? parsed.history : [],
        presets: Array.isArray(parsed.presets) ? parsed.presets : [],
      };
      // Recover any jobs that were mid-flight when the process exited
      let changed = false;
      for (const job of this.state.jobs) {
        if (["probing", "downloading", "postprocessing"].includes(job.status)) {
          job.status = "interrupted";
          job.stage = "interrupted";
          job.updatedAt = new Date().toISOString();
          changed = true;
        }
      }
      if (changed) {
        await this.flush();
      }
    } catch (err) {
      if (err.code === "ENOENT") {
        await this.flush();
      } else {
        throw err;
      }
    }
  }

  async flush() {
    this.writeChain = this.writeChain.then(async () => {
      await mkdir(dirname(this.filePath), { recursive: true });
      const tmp = `${this.filePath}.${randomBytes(6).toString("hex")}.tmp`;
      await writeFile(tmp, JSON.stringify(this.state, null, 2), "utf8");
      await rename(tmp, this.filePath);
    });
    return this.writeChain;
  }

  getSettings() {
    return { ...this.state.settings };
  }

  async updateSettings(patch) {
    this.state.settings = { ...this.state.settings, ...patch };
    await this.flush();
    return this.getSettings();
  }

  listJobs() {
    return this.state.jobs.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  getJob(id) {
    return this.state.jobs.find((j) => j.id === id) || null;
  }

  async upsertJob(job) {
    const idx = this.state.jobs.findIndex((j) => j.id === job.id);
    if (idx >= 0) {
      this.state.jobs[idx] = job;
    } else {
      this.state.jobs.unshift(job);
    }
    await this.flush();
    return job;
  }

  async removeJob(id) {
    this.state.jobs = this.state.jobs.filter((j) => j.id !== id);
    await this.flush();
  }

  listHistory(query = "") {
    const q = query.trim().toLowerCase();
    const items = this.state.history.slice().sort((a, b) => b.completedAt.localeCompare(a.completedAt));
    if (!q) return items;
    return items.filter(
      (item) =>
        (item.title || "").toLowerCase().includes(q) ||
        (item.url || "").toLowerCase().includes(q) ||
        (item.uploader || "").toLowerCase().includes(q)
    );
  }

  async addHistory(entry) {
    this.state.history = this.state.history.filter((h) => h.url !== entry.url);
    this.state.history.unshift(entry);
    if (this.state.history.length > 500) {
      this.state.history.length = 500;
    }
    await this.flush();
  }

  async clearHistory() {
    this.state.history = [];
    await this.flush();
  }
}
