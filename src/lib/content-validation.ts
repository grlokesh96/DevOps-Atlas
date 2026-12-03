import { CONTENT_TYPES } from "./meta";
import type { ContentFormInput } from "./types";
export function validContent(value: unknown, partial = false): value is Partial<ContentFormInput> & { published?: boolean } {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const v = value as Record<string, unknown>;
  if ((!partial || "type" in v) && !CONTENT_TYPES.some(t => t === v.type)) return false;
  for (const key of ["title", "body", "description", "category", "author", "cover", "date", "difficulty"]) {
    if (key in v && typeof v[key] !== "string") return false;
    if ((!partial || key in v) && ["title", "body"].includes(key) && (typeof v[key] !== "string" || !v[key].trim())) return false;
  }
  if ("tags" in v && (!Array.isArray(v.tags) || !v.tags.every(t => typeof t === "string"))) return false;
  if ("status" in v && v.status !== "draft" && v.status !== "published") return false;
  if ("published" in v && typeof v.published !== "boolean") return false;
  return true;
}
