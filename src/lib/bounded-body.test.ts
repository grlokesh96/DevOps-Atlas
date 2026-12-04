import { describe, expect, it } from "vitest";
import { boundedBody, BodyLimitError } from "./bounded-body";

function stream(chunks: number[][]) {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(Uint8Array.from(chunk));
      controller.close();
    },
  });
}

describe("bounded request body", () => {
  it("accepts exactly the limit", async () => {
    expect(Array.from(new Uint8Array(await boundedBody(stream([[1], [2, 3]]), 3)))).toEqual([1, 2, 3]);
  });
  it("rejects cumulative oversized chunks without Content-Length", async () => {
    await expect(boundedBody(stream([[1, 2], [3, 4]]), 3)).rejects.toBeInstanceOf(BodyLimitError);
  });
  it("handles an empty body", async () => {
    expect((await boundedBody(null, 3)).byteLength).toBe(0);
  });
});
