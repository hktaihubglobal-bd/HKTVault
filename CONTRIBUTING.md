# Contributing to HKTVault

Contributions are welcome! HKTVault is intentionally kept **zero-dependency** (`dependencies: {}`) so it remains fast, auditable, and easy to run anywhere.

## Guidelines
1. Keep runtime dependencies at zero — use Node.js built-in modules (`node:http`, `node:crypto`, `node:fs/promises`, `node:child_process`, etc.).
2. Add unit or integration tests in `test/*.test.mjs` using `node:test` and `node:assert/strict`.
3. Run `npm test` before submitting a pull request.
