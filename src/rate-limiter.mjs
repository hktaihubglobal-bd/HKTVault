/**
 * Domain-aware rate limiter to prevent IP bans or account restrictions
 * when downloading playlists or multiple videos from the same platform.
 */
export class DomainRateLimiter {
  constructor(minDelayMs = 2500) {
    this.minDelayMs = minDelayMs;
    this.lastAccess = new Map();
    this.chains = new Map();
  }

  setMinDelay(ms) {
    this.minDelayMs = Math.max(0, Number(ms) || 0);
  }

  static extractDomain(rawUrl) {
    try {
      const host = new URL(rawUrl).hostname.toLowerCase();
      const parts = host.split(".");
      return parts.length >= 2 ? parts.slice(-2).join(".") : host;
    } catch {
      return "unknown";
    }
  }

  async acquire(rawUrl) {
    const domain = DomainRateLimiter.extractDomain(rawUrl);
    const previous = this.chains.get(domain) || Promise.resolve();
    let release;
    const current = new Promise((resolve) => {
      release = resolve;
    });
    this.chains.set(domain, current);

    await previous;
    try {
      const now = Date.now();
      const last = this.lastAccess.get(domain) || 0;
      const waitMs = Math.max(0, this.minDelayMs - (now - last));
      if (waitMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, waitMs));
      }
      this.lastAccess.set(domain, Date.now());
      return { domain, waitedMs: waitMs };
    } finally {
      release();
    }
  }
}
