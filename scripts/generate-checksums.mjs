import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const TARGETS = ["bin", "src", "public", "HKTVault.bat", "HKTVault.command", "package.json", "LICENSE"];

async function collectFiles(entry) {
  const full = join(ROOT, entry);
  try {
    const entries = await readdir(full, { withFileTypes: true });
    const files = [];
    for (const item of entries) {
      const rel = join(entry, item.name);
      if (item.isDirectory()) {
        files.push(...(await collectFiles(rel)));
      } else if (item.isFile()) {
        files.push(rel);
      }
    }
    return files;
  } catch {
    return [entry];
  }
}

const allFiles = [];
for (const t of TARGETS) {
  allFiles.push(...(await collectFiles(t)));
}
allFiles.sort();

const lines = [
  "# HKTVault — HKT AI HUB (DISCOVER. LEARN. CREATE.)",
  "# Official channel: https://www.facebook.com/hktaihib",
  `# Generated: ${new Date().toISOString()}`,
  "",
];

for (const rel of allFiles) {
  const buf = await readFile(join(ROOT, rel));
  const hash = createHash("sha256").update(buf).digest("hex");
  lines.push(`${hash}  ${rel.replace(/\\/g, "/")}`);
}

await writeFile(join(ROOT, "SHA256SUMS.txt"), lines.join("\n") + "\n", "utf8");
console.log(`Generated SHA256SUMS.txt for ${allFiles.length} files.`);
