import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { isSunoUrl, probeSuno } from "./suno.mjs";

const execFileAsync = promisify(execFile);

const SUPPORTED_BROWSERS = new Set(["chrome", "edge", "firefox", "brave", "opera", "vivaldi", "safari"]);

export function sanitizeHttpUrl(raw) {
  const trimmed = String(raw || "").trim();
  const match = trimmed.match(/https?:\/\/[^\s"'<>]+/i);
  const candidate = (match ? match[0] : trimmed).replace(/[.,;!?)\]}'"]+$/, "");
  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error("Invalid URL format");
  }
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Only http:// and https:// URLs are supported");
  }
  return parsed.toString();
}

export function normalizeBrowserName(name) {
  const lower = String(name || "").trim().toLowerCase();
  return SUPPORTED_BROWSERS.has(lower) ? lower : null;
}

export async function analyzeUrl({ ytdlpPath, url, cookieFile = null, browser = null }) {
  const safeUrl = sanitizeHttpUrl(url);
  if (isSunoUrl(safeUrl)) {
    return probeSuno(safeUrl);
  }
  const args = [
    "--dump-single-json",
    "--no-warnings",
    "--flat-playlist",
    "--playlist-end",
    "100",
  ];

  if (cookieFile) {
    args.push("--cookies", cookieFile);
  } else {
    const safeBrowser = normalizeBrowserName(browser);
    if (safeBrowser) {
      args.push("--cookies-from-browser", safeBrowser);
    }
  }

  args.push("--", safeUrl);

  const { stdout } = await execFileAsync(ytdlpPath, args, {
    timeout: 60_000,
    maxBuffer: 25 * 1024 * 1024,
    windowsHide: true,
  });

  const data = JSON.parse(stdout);
  const isPlaylist = Array.isArray(data.entries);
  const entries = isPlaylist ? data.entries.filter(Boolean) : [data];

  const items = entries.map((entry, idx) => ({
    id: String(entry.id || `item-${idx + 1}`),
    title: entry.title || `Media ${idx + 1}`,
    url: entry.webpage_url || entry.url || safeUrl,
    duration: typeof entry.duration === "number" ? entry.duration : null,
    uploader: entry.uploader || entry.channel || data.uploader || null,
    thumbnail: entry.thumbnail || (Array.isArray(entry.thumbnails) ? entry.thumbnails.at(-1)?.url : null) || null,
    extractor: entry.extractor || data.extractor || null,
  }));

  const formats = Array.isArray(data.formats)
    ? [
        ...new Set(
          data.formats
            .filter((f) => f.height && f.vcodec !== "none")
            .map((f) => `${f.height}p`)
        ),
      ].sort((a, b) => parseInt(b, 10) - parseInt(a, 10))
    : [];

  return {
    title: data.title || items[0]?.title || "Untitled",
    sourceType: isPlaylist ? "playlist" : "single",
    itemCount: items.length,
    availableQualities: formats,
    items,
  };
}
