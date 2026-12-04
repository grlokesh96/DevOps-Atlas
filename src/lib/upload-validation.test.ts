import { describe, expect, it } from "vitest";
import { validPdfSignature } from "./upload-validation";

describe("PDF signature", () => {
  it("accepts a PDF header", () => expect(validPdfSignature(new TextEncoder().encode("%PDF-1.7"))).toBe(true));
  it("rejects mislabeled and truncated content", () => {
    for (const value of ["<html>", "%PDF", "", "plain text"]) {
      expect(validPdfSignature(new TextEncoder().encode(value))).toBe(false);
    }
  });
});
