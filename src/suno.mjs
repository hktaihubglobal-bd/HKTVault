import { createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";

const SUNO_HOSTS = new Set(["suno.com", "www.suno.com", "suno.ai", "www.suno.ai", "app.suno.ai"]);
const UUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

export function isSunoUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return SUNO_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function extractSunoIdFromText(text) {
  const match = String(text || "").match(UUID_RE);
  return match ? match[0] : null;
}

function decodeHtmlEntities(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function extractMeta(html, property) {
  const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']+)["']`, "i");
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${property}["']`, "i");
  const m = html.match(re1) || html.match(re2);
  return m ? decodeHtmlEntities(m[1]).trim() : null;
}

export function sanitizeFilename(name) {
  return String(name || "Suno Track")
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, "_")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120) || "Suno Track";
}

export async function probeSuno(rawUrl) {
  const res = await fetch(rawUrl, {
    redirect: "follow",
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      "Accept": "text/html,application/xhtml+xml",
    },
  });
  if (!res.ok) {
    throw new Error(`Suno returned HTTP ${res.status}`);
  }

  const finalUrl = res.url || rawUrl;
  const html = await res.text();
  const id = extractSunoIdFromText(finalUrl) || extractSunoIdFromText(extractMeta(html, "og:url")) || extractSunoIdFromText(html);

  if (!id) {
    throw new Error("Could not find Suno song ID from this URL. Make sure it is a public Suno song link.");
  }

  const rawTitle = extractMeta(html, "og:title") || html.match(/<title>([^<]+)<\/title>/i)?.[1] || `Suno ${id}`;
  const title = rawTitle.replace(/\s*\|\s*Suno\s*$/i, "").trim();
  const thumbnail = extractMeta(html, "og:image");
  const audioUrl = extractMeta(html, "og:audio") || `https://cdn1.suno.ai/${id}.mp3`;
  const videoUrl = extractMeta(html, "og:video") || `https://cdn1.suno.ai/${id}.mp4`;

  return {
    title,
    sourceType: "single",
    itemCount: 1,
    availableQualities: ["MP4 Video", "MP3 Audio"],
    items: [
      {
        id,
        title,
        url: finalUrl,
        duration: null,
        uploader: "Suno AI",
        thumbnail,
        extractor: "suno-native",
        audioUrl,
        videoUrl,
      },
    ],
  };
}

export async function downloadSuno({ url, outputDir, audioOnly, onProgress }) {
  const probed = await probeSuno(url);
  const item = probed.items[0];
  const ext = audioOnly ? "mp3" : "mp4";
  const mediaUrl = audioOnly ? item.audioUrl : item.videoUrl;

  let res = await fetch(mediaUrl, {
    headers: { "User-Agent": "HKTVault/1.0" },
  });

  // Fallback to MP3 if MP4 video is not generated for this Suno track
  let finalExt = ext;
  if (!res.ok && !audioOnly) {
    res = await fetch(item.audioUrl, { headers: { "User-Agent": "HKTVault/1.0" } });
    finalExt = "mp3";
  }
  if (!res.ok) {
    throw new Error(`Failed to download Suno media (HTTP ${res.status})`);
  }

  await mkdir(outputDir, { recursive: true });
  const safeTitle = sanitizeFilename(item.title);
  const outputPath = join(outputDir, `${safeTitle} [${item.id}].${finalExt}`);

  const totalBytes = Number(res.headers.get("content-length")) || 0;
  let downloaded = 0;
  const startedAt = Date.now();

  const reader = res.body.getReader();
  const nodeStream = new Readable({
    async read() {
      try {
        const { done, value } = await reader.read();
        if (done) {
          this.push(null);
          return;
        }
        downloaded += value.byteLength;
        const elapsed = Math.max(0.1, (Date.now() - startedAt) / 1000);
        const speedKbps = `${(downloaded / 1024 / elapsed).toFixed(1)}KiB/s`;
        const progress = totalBytes > 0 ? Math.min(99, Math.round((downloaded / totalBytes) * 100)) : 50;
        onProgress?.({ progress, speed: speedKbps, eta: totalBytes > 0 ? "00:01" : ".." });
        this.push(Buffer.from(value));
      } catch (err) {
        this.destroy(err);
      }
    },
  });

  await pipeline(nodeStream, createWriteStream(outputPath));
  return outputPath;
}
