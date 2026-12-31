import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AppStore } from "../src/store.mjs";

test("AppStore persists jobs, history, and recovers interrupted jobs on init", async () => {
  const dir = await mkdtemp(join(tmpdir(), "sv-store-"));
  try {
    const store1 = new AppStore(dir);
    await store1.init();
    await store1.upsertJob({
      id: "job-1",
      url: "https://example.com/v1",
      title: "Video 1",
      status: "downloading",
      stage: "downloading",
      progress: 45,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    await store1.addHistory({
      id: "hist-1",
      url: "https://example.com/v0",
      title: "Completed Video",
      outputPath: "/tmp/v0.mp4",
      completedAt: new Date().toISOString(),
    });

    const store2 = new AppStore(dir);
    await store2.init();
    const recovered = store2.getJob("job-1");
    assert.equal(recovered.status, "interrupted");
    assert.equal(store2.listHistory("Completed").length, 1);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
