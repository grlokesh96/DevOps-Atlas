import { describe, expect, it } from "vitest";
import config from "../../next.config";

describe("security headers", () => {
  it("restricts embedding, plugins and sensitive browser permissions", async () => {
    const rules = await config.headers!();
    const headers = Object.fromEntries(rules[0].headers.map(({ key, value }) => [key, value]));
    expect(headers["Content-Security-Policy"]).toContain("frame-ancestors 'none'");
    expect(headers["Content-Security-Policy"]).toContain("object-src 'none'");
    expect(headers["Permissions-Policy"]).toContain("camera=()");
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
  });
});
