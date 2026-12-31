import test from "node:test";
import assert from "node:assert/strict";
import { DomainRateLimiter } from "../src/rate-limiter.mjs";

test("DomainRateLimiter enforces minimum delay per domain", async () => {
  const limiter = new DomainRateLimiter(120);
  const first = await limiter.acquire("https://www.youtube.com/watch?v=1");
  assert.equal(first.domain, "youtube.com");
  assert.equal(first.waitedMs, 0);

  const second = await limiter.acquire("https://m.youtube.com/watch?v=2");
  assert.equal(second.domain, "youtube.com");
  assert.ok(second.waitedMs >= 80, `expected >= 80ms wait, got ${second.waitedMs}`);

  // Different domain should not be delayed
  const other = await limiter.acquire("https://vimeo.com/123");
  assert.equal(other.domain, "vimeo.com");
  assert.equal(other.waitedMs, 0);
});
