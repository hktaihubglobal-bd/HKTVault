import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CookieVault, decryptVaultPayload, encryptVaultPayload } from "../src/crypto-vault.mjs";

test("encryptVaultPayload & decryptVaultPayload round-trip and tamper detection", () => {
  const secret = "# Netscape HTTP Cookie File\n.example.com\tTRUE\t/\tFALSE\t0\tsession\tabc123";
  const encrypted = encryptVaultPayload(secret, "my-passphrase");
  assert.notEqual(encrypted.toString("utf8"), secret);
  assert.equal(decryptVaultPayload(encrypted, "my-passphrase"), secret);

  assert.throws(() => decryptVaultPayload(encrypted, "wrong-passphrase"));

  const tampered = Buffer.from(encrypted);
  tampered[tampered.length - 1] ^= 0xff;
  assert.throws(() => decryptVaultPayload(tampered, "my-passphrase"));
});

test("CookieVault saves, loads, and cleans up temporary cookie files", async () => {
  const dir = await mkdtemp(join(tmpdir(), "sv-vault-"));
  try {
    const vault = new CookieVault(dir);
    assert.equal(await vault.exists(), false);
    await vault.saveCookies("session=xyz");
    assert.equal(await vault.exists(), true);
    assert.equal(await vault.loadCookies(), "session=xyz");

    let seenPath = null;
    const result = await vault.withTemporaryCookieFile("", async (tmpPath) => {
      seenPath = tmpPath;
      return "ok";
    });
    assert.equal(result, "ok");
    assert.ok(seenPath);

    await vault.clear();
    assert.equal(await vault.exists(), false);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
