import { expect, it } from "vitest";
import { uniqueUploadName } from "./store";
it("avoids collisions for identical filenames", () => { const a = uniqueUploadName("file.pdf"); const b = uniqueUploadName("file.pdf"); expect(a).not.toBe(b); expect(a.endsWith(".pdf")).toBe(true); });

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { vi } from "vitest";
it("retains independent metadata for overlapping uploads", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "atlas-upload-"));
  vi.stubEnv("CONTENT_DIR", dir);
  vi.resetModules();
  try {
    const store = await import("./store");
    const records = await Promise.all(Array.from({length: 30}, (_, i) => Promise.resolve().then(() => store.saveUploadedFile("same.txt", Buffer.from(String(i)), ""))));
    expect(new Set(records.map(r => r.name)).size).toBe(30);
    expect(store.listUploads()).toHaveLength(30);
    for (const record of records) expect(fs.existsSync(store.uploadFilePath(record.name)!)).toBe(true);
    vi.resetModules();
    expect((await import("./store")).listUploads()).toHaveLength(30);
  } finally { vi.unstubAllEnvs(); vi.resetModules(); fs.rmSync(dir, {recursive:true,force:true}); }
});
