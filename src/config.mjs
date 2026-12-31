import { homedir } from "node:os";
import { join } from "node:path";

export const APP_NAME = "HKTVault";
export const APP_VERSION = "1.0.0";

export function getDataDir(customDir) {
  return customDir || process.env.HKTVAULT_DATA_DIR || join(homedir(), ".hktvault");
}

export function getDefaultOutputDir() {
  return join(homedir(), "Downloads", "HKTVault");
}

export function getDefaultSettings() {
  return {
    language: "vi",
    outputDir: getDefaultOutputDir(),
    concurrency: 3,
    minDomainDelayMs: 2500,
    defaultQuality: "best",
    namingTemplate: "%(title).120B [%(id)s].%(ext)s",
    autoCheckUpdates: false,
  };
}
