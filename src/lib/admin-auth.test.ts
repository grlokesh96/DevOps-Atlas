import { describe, expect, it } from "vitest";
import { authorized, sameOrigin } from "./admin-auth";

describe("admin authorization", () => {
  const header = "Basic " + Buffer.from("admin:test-password").toString("base64");
  it("fails closed without credentials", () => {
    expect(authorized(header, undefined, undefined)).toBe(false);
    expect(authorized(null, "admin", "test-password")).toBe(false);
  });
  it("accepts only matching credentials", () => {
    expect(authorized(header, "admin", "test-password")).toBe(true);
    expect(authorized(header, "admin", "wrong")).toBe(false);
    expect(authorized("Bearer token", "admin", "test-password")).toBe(false);
  });
  it("rejects missing and foreign origins", () => {
    expect(sameOrigin(null, "https://example.com")).toBe(false);
    expect(sameOrigin("https://other.example", "https://example.com")).toBe(false);
    expect(sameOrigin("https://example.com", "https://example.com")).toBe(true);
  });
});
