import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CookieVault } from "../src/crypto-vault.mjs";
import { DomainRateLimiter } from "../src/rate-limiter.mjs";
import { DownloadQueue } from "../src/queue.mjs";
import { createAppServer } from "../src/server.mjs";
import { AppStore } from "../src/store.mjs";
import { ToolManager } from "../src/tools.mjs";

test("HTTP server enforces security headers, rejects external origins, and serves API", async () => {
  const dir = await mkdtemp(join(tmpdir(), "sv-srv-"));
  const store = new AppStore(dir);
  await store.init();
  const toolManager = new ToolManager(dir);
  const vault = new CookieVault(dir);
  const rateLimiter = new DomainRateLimiter(0);
  const queue = new DownloadQueue({ store, toolManager, vault, rateLimiter });

  const server = createAppServer({ store, toolManager, vault, queue });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get("x-frame-options"), "DENY");
    assert.equal(healthRes.headers.get("x-content-type-options"), "nosniff");
    const health = await healthRes.json();
    assert.equal(health.ok, true);

    const forbiddenRes = await fetch(`${baseUrl}/api/settings`, {
      headers: { Origin: "https://evil.example.com" },
    });
    assert.equal(forbiddenRes.status, 403);

    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.ok(html.includes("HKTVault"));
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await rm(dir, { recursive: true, force: true });
  }
});
