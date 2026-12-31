import test from "node:test";
import assert from "node:assert/strict";
import { extractSunoIdFromText, isSunoUrl, sanitizeFilename } from "../src/suno.mjs";

test("isSunoUrl detects supported Suno domains", () => {
  assert.equal(isSunoUrl("https://suno.com/song/123e4567-e89b-12d3-a456-426614174000"), true);
  assert.equal(isSunoUrl("https://www.suno.ai/song/123e4567-e89b-12d3-a456-426614174000"), true);
  assert.equal(isSunoUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ"), false);
});

test("extractSunoIdFromText extracts UUID and sanitizeFilename strips unsafe chars", () => {
  const id = extractSunoIdFromText("https://suno.com/song/a1b2c3d4-e5f6-4789-abcd-0123456789ef?sh=xyz");
  assert.equal(id, "a1b2c3d4-e5f6-4789-abcd-0123456789ef");
  assert.equal(sanitizeFilename('My: "Song" / Test?'), "My_ _Song_ _ Test_");
});
