import { describe, expect, it, vi } from "vitest";
import { reserveAdminAttempt } from "./admin-throttle";

describe("shared authentication budget", () => {
  it("uses the shared atomic counter and rejects excess failures", async () => {
    let count = 0;
    const send = vi.fn(async () => Response.json({ result: ++count }));
    for (let i = 0; i < 10; i++) expect(await reserveAdminAttempt("https://redis.example", "test", send)).toBe("allow");
    expect(await reserveAdminAttempt("https://redis.example", "test", send)).toBe("limited");
    expect(JSON.parse(String(send.mock.calls.length && (send as unknown as {mock:{calls:unknown[][]}}).mock.calls[0][1] && ((send as unknown as {mock:{calls:[string,RequestInit][]}}).mock.calls[0][1]).body))[0]).toBe("EVAL");
  });
  it("fails closed when unconfigured or unavailable", async () => {
    expect(await reserveAdminAttempt()).toBe("unavailable");
    expect(await reserveAdminAttempt("https://redis.example", "test", async () => new Response(null, {status: 503}))).toBe("unavailable");
  });
});
