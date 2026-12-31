import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { hostname, userInfo } from "node:os";

const MAGIC = Buffer.from("HKTVLT01", "ascii");
const SALT_LEN = 16;
const IV_LEN = 12;
const TAG_LEN = 16;
const KEY_LEN = 32;

/**
 * Derives a 256-bit key using scrypt.
 * When no user passphrase is provided, binds the key to the local OS user/host
 * combined with the random per-file salt so the vault cannot be trivially copied
 * to another machine.
 */
function deriveKey(salt, passphrase = "") {
  const secret = passphrase
    ? `pass:${passphrase}`
    : `os:${userInfo().username}@${hostname()}:hktvault-v1`;
  return scryptSync(secret, salt, KEY_LEN, { N: 16384, r: 8, p: 1 });
}

export function encryptVaultPayload(plaintext, passphrase = "") {
  const salt = randomBytes(SALT_LEN);
  const iv = randomBytes(IV_LEN);
  const key = deriveKey(salt, passphrase);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([MAGIC, salt, iv, tag, ciphertext]);
}

export function decryptVaultPayload(buffer, passphrase = "") {
  const minLen = MAGIC.length + SALT_LEN + IV_LEN + TAG_LEN;
  if (!Buffer.isBuffer(buffer) || buffer.length < minLen) {
    throw new Error("Invalid vault file: too short");
  }
  if (!buffer.subarray(0, MAGIC.length).equals(MAGIC)) {
    throw new Error("Invalid vault file: unrecognized header");
  }
  let offset = MAGIC.length;
  const salt = buffer.subarray(offset, offset + SALT_LEN);
  offset += SALT_LEN;
  const iv = buffer.subarray(offset, offset + IV_LEN);
  offset += IV_LEN;
  const tag = buffer.subarray(offset, offset + TAG_LEN);
  offset += TAG_LEN;
  const ciphertext = buffer.subarray(offset);

  const key = deriveKey(salt, passphrase);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  try {
    const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return plaintext.toString("utf8");
  } catch {
    throw new Error("Failed to decrypt cookie vault (wrong passphrase or corrupted file)");
  }
}

export class CookieVault {
  constructor(dataDir) {
    this.vaultPath = join(dataDir, "cookies.vault");
  }

  async exists() {
    try {
      await readFile(this.vaultPath);
      return true;
    } catch {
      return false;
    }
  }

  async saveCookies(cookieText, passphrase = "") {
    if (typeof cookieText !== "string" || !cookieText.trim()) {
      throw new Error("Cookie content cannot be empty");
    }
    await mkdir(dirname(this.vaultPath), { recursive: true });
    const encrypted = encryptVaultPayload(cookieText, passphrase);
    const tmpPath = `${this.vaultPath}.${randomBytes(6).toString("hex")}.tmp`;
    await writeFile(tmpPath, encrypted, { mode: 0o600 });
    await rename(tmpPath, this.vaultPath);
  }

  async loadCookies(passphrase = "") {
    const raw = await readFile(this.vaultPath);
    return decryptVaultPayload(raw, passphrase);
  }

  async clear() {
    await rm(this.vaultPath, { force: true });
  }

  /**
   * Creates a short-lived plaintext cookie file for yt-dlp and guarantees cleanup.
   */
  async withTemporaryCookieFile(passphrase, fn) {
    const content = await this.loadCookies(passphrase);
    const tmpFile = join(dirname(this.vaultPath), `.tmp-cookies-${randomBytes(8).toString("hex")}.txt`);
    await writeFile(tmpFile, content, { mode: 0o600 });
    try {
      return await fn(tmpFile);
    } finally {
      await rm(tmpFile, { force: true }).catch(() => {});
    }
  }
}
