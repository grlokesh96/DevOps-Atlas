import { expect, it } from "vitest";
import { uniqueUploadName } from "./store";
it("avoids collisions for identical filenames", () => { const a = uniqueUploadName("file.pdf"); const b = uniqueUploadName("file.pdf"); expect(a).not.toBe(b); expect(a.endsWith(".pdf")).toBe(true); });
