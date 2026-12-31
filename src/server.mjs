import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { analyzeUrl } from "./analyzer.mjs";

const PUBLIC_DIR = fileURLToPath(new URL("../public", import.meta.url));

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; connect-src 'self'; object-src 'none'; frame-src 'none'; base-uri 'self'",
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    ...SECURITY_HEADERS,
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

async function readJsonBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 2 * 1024 * 1024) throw new Error("Request body too large");
    chunks.push(chunk);
  }
  const text = Buffer.concat(chunks).toString("utf8").trim();
  return text ? JSON.parse(text) : {};
}

function isAllowedOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    return parsed.hostname === "127.0.0.1" || parsed.hostname === "localhost";
  } catch {
    return false;
  }
}

export function createAppServer({ store, toolManager, vault, queue }) {
  const sseClients = new Set();

  const broadcast = (event, payload) => {
    const msg = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const res of sseClients) {
      res.write(msg);
    }
  };

  queue.on("job:created", (job) => broadcast("job:created", job));
  queue.on("job:updated", (job) => broadcast("job:updated", job));
  queue.on("job:progress", (p) => broadcast("job:progress", p));
  queue.on("job:completed", (job) => broadcast("job:completed", job));
  queue.on("job:failed", (job) => broadcast("job:failed", job));

  return createServer(async (req, res) => {
    try {
      if (!isAllowedOrigin(req)) {
        return sendJson(res, 403, { error: "Forbidden origin" });
      }

      const url = new URL(req.url, "http://127.0.0.1");
      const path = url.pathname;

      if (path === "/api/events" && req.method === "GET") {
        res.writeHead(200, {
          ...SECURITY_HEADERS,
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        });
        res.write("event: ping\ndata: {}\n\n");
        sseClients.add(res);
        req.on("close", () => sseClients.delete(res));
        return;
      }

      if (path === "/api/health" && req.method === "GET") {
        return sendJson(res, 200, { ok: true, app: "HKTVault", version: "1.0.0" });
      }

      if (path === "/api/tools" && req.method === "GET") {
        return sendJson(res, 200, await toolManager.status());
      }

      if (path === "/api/tools/install-ytdlp" && req.method === "POST") {
        const result = await toolManager.installOrUpdateYtDlp();
        return sendJson(res, 200, result);
      }

      if (path === "/api/settings" && req.method === "GET") {
        return sendJson(res, 200, store.getSettings());
      }

      if (path === "/api/settings" && req.method === "PUT") {
        const body = await readJsonBody(req);
        return sendJson(res, 200, await store.updateSettings(body));
      }

      if (path === "/api/analyze" && req.method === "POST") {
        const body = await readJsonBody(req);
        const ytdlp = await toolManager.resolveYtDlp();
        if (!ytdlp.available) {
          return sendJson(res, 400, { error: "yt-dlp is not installed yet. Install it in Tools first." });
        }
        const runAnalyze = (cookieFile) =>
          analyzeUrl({
            ytdlpPath: ytdlp.path,
            url: body.url,
            cookieFile,
            browser: body.browser || null,
          });
        const result =
          body.useVaultCookies && (await vault.exists())
            ? await vault.withTemporaryCookieFile("", runAnalyze)
            : await runAnalyze(null);
        return sendJson(res, 200, result);
      }

      if (path === "/api/jobs" && req.method === "GET") {
        return sendJson(res, 200, store.listJobs());
      }

      if (path === "/api/jobs" && req.method === "POST") {
        const body = await readJsonBody(req);
        const job = await queue.enqueue(body);
        return sendJson(res, 201, job);
      }

      const cancelMatch = path.match(/^\/api\/jobs\/([^/]+)\/cancel$/);
      if (cancelMatch && req.method === "POST") {
        return sendJson(res, 200, await queue.cancel(cancelMatch[1]));
      }

      const retryMatch = path.match(/^\/api\/jobs\/([^/]+)\/retry$/);
      if (retryMatch && req.method === "POST") {
        return sendJson(res, 200, await queue.retry(retryMatch[1]));
      }

      const jobMatch = path.match(/^\/api\/jobs\/([^/]+)$/);
      if (jobMatch && req.method === "DELETE") {
        await store.removeJob(jobMatch[1]);
        return sendJson(res, 200, { deleted: true });
      }

      if (path === "/api/history" && req.method === "GET") {
        const q = url.searchParams.get("q") || "";
        return sendJson(res, 200, store.listHistory(q));
      }

      if (path === "/api/history" && req.method === "DELETE") {
        await store.clearHistory();
        return sendJson(res, 200, { cleared: true });
      }

      if (path === "/api/vault/status" && req.method === "GET") {
        return sendJson(res, 200, { hasCookies: await vault.exists() });
      }

      if (path === "/api/vault/cookies" && req.method === "POST") {
        const body = await readJsonBody(req);
        await vault.saveCookies(body.cookies || "", "");
        return sendJson(res, 200, { saved: true });
      }

      if (path === "/api/vault/cookies" && req.method === "DELETE") {
        await vault.clear();
        return sendJson(res, 200, { cleared: true });
      }

      // Serve static Web Studio files safely
      const reqFile = path === "/" ? "index.html" : path.replace(/^\/+/, "");
      const safeRel = normalize(reqFile).replace(/^(\.\.(\/|\\|$))+/, "");
      const fullPath = join(PUBLIC_DIR, safeRel);
      if (!fullPath.startsWith(PUBLIC_DIR)) {
        return sendJson(res, 403, { error: "Forbidden" });
      }
      const content = await readFile(fullPath);
      const mime = MIME_TYPES[extname(fullPath)] || "application/octet-stream";
      res.writeHead(200, { ...SECURITY_HEADERS, "Content-Type": mime });
      res.end(content);
    } catch (err) {
      sendJson(res, 500, { error: err.message || "Internal server error" });
    }
  });
}
