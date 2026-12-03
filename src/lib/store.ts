import fs from "fs";
import { randomUUID } from "node:crypto";
import path from "path";
import matter from "gray-matter";
import { CONTENT_DIR, TYPE_META } from "./content";
import type { ContentFormInput, ContentType, UploadMeta } from "./types";

export const UPLOAD_DIR = path.join(CONTENT_DIR, "uploads");
const MANIFEST_PATH = path.join(UPLOAD_DIR, "manifest.json");

function atomicWrite(file: string, data: string | Uint8Array) {
  const temp = file + "." + randomUUID() + ".tmp";
  try { fs.writeFileSync(temp, data, { flag: "wx" }); fs.renameSync(temp, file); }
  finally { if (fs.existsSync(temp)) fs.unlinkSync(temp); }
}

export const DEFAULT_AUTHOR = "DevOps-Atlas";

export function contentFilePath(type: ContentType, slug: string): string {
  return path.join(CONTENT_DIR, TYPE_META[type].dir, `${slug}.md`);
}

function frontmatterFrom(input: ContentFormInput): Record<string, unknown> {
  const data: Record<string, unknown> = {
    title: input.title,
    description: input.description,
    type: input.type,
    category: input.category,
    tags: input.tags,
  };
  if (input.difficulty) data.difficulty = input.difficulty;
  data.author = input.author || DEFAULT_AUTHOR;
  if (input.cover) data.cover = input.cover;
  data.published = input.status === "published";
  data.date = input.date || new Date().toISOString().slice(0, 10);
  return data;
}

export function saveContent(input: ContentFormInput & { slug: string }): string {
  const filePath = contentFilePath(input.type, input.slug);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const data = frontmatterFrom(input);
  const doc = matter.stringify(`${input.body.trim()}\n`, data);
  atomicWrite(filePath, doc);
  return filePath;
}

export function readRawContent(
  type: ContentType,
  slug: string,
): { data: Record<string, unknown>; content: string } {
  const filePath = contentFilePath(type, slug);
  if (!fs.existsSync(filePath)) throw new Error("Content not found");
  return matter(fs.readFileSync(filePath, "utf8"));
}

export function updateContent(
  type: ContentType,
  slug: string,
  patch: Partial<ContentFormInput> & { published?: boolean },
): void {
  const { data, content } = readRawContent(type, slug);
  const next: Record<string, unknown> = { ...data };
  if (patch.title !== undefined) next.title = patch.title;
  if (patch.description !== undefined) next.description = patch.description;
  if (patch.category !== undefined) next.category = patch.category;
  if (patch.tags !== undefined) next.tags = patch.tags;
  if (patch.author !== undefined) next.author = patch.author;
  if (patch.cover !== undefined) next.cover = patch.cover;
  if (patch.date !== undefined) next.date = patch.date;
  if (patch.difficulty !== undefined) next.difficulty = patch.difficulty;
  if (patch.status !== undefined) {
    next.published = patch.status === "published";
  } else if (typeof patch.published === "boolean") {
    next.published = patch.published;
  }
  const body = patch.body ?? content;
  const doc = matter.stringify(`${body.trim()}\n`, next);
  atomicWrite(contentFilePath(type, slug), doc);
}

export function deleteContent(type: ContentType, slug: string): void {
  const filePath = contentFilePath(type, slug);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
}

export function slugExists(type: ContentType, slug: string): boolean {
  return fs.existsSync(contentFilePath(type, slug));
}

/* ---------------- uploads ---------------- */

export function listUploads(): UploadMeta[] {
  const records = new Map<string, UploadMeta>();
  if (fs.existsSync(MANIFEST_PATH)) {
    const legacy = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8")) as UploadMeta[];
    for (const record of legacy) records.set(record.name, record);
  }
  const dir = path.join(UPLOAD_DIR, ".metadata");
  if (fs.existsSync(dir)) {
    for (const file of fs.readdirSync(dir).filter(f => f.endsWith(".json"))) {
      const record = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as UploadMeta;
      records.set(record.name, record);
    }
  }
  return [...records.values()].sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt) || a.name.localeCompare(b.name));
}

export function sanitizeFilename(name: string): string {
  return path
    .basename(name)
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[.-]+/, "");
}

export function uniqueUploadName(name: string): string {
  return `devops-atlas-${randomUUID()}-${name}`;
}

export function saveUploadedFile(originalName: string, bytes: Uint8Array, preview: string): UploadMeta {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const name = sanitizeFilename(originalName);
  const isPdf = name.endsWith(".pdf");
  const prefixed = uniqueUploadName(name);
  atomicWrite(path.join(UPLOAD_DIR, prefixed), bytes);
  const meta: UploadMeta = {
    name: prefixed,
    originalName,
    kind: isPdf ? "pdf" : "txt",
    size: bytes.byteLength,
    title: originalName.replace(/\.[^.]+$/, ""),
    preview,
    uploadedAt: new Date().toISOString(),
  };
  const dir = path.join(UPLOAD_DIR, ".metadata");
  fs.mkdirSync(dir, { recursive: true });
  atomicWrite(path.join(dir, prefixed + ".json"), JSON.stringify(meta));
  return meta;
}

export function uploadFilePath(name: string): string | null {
  const safe = path.basename(name);
  const filePath = path.join(UPLOAD_DIR, safe);
  if (!filePath.startsWith(UPLOAD_DIR + path.sep)) return null;
  return fs.existsSync(filePath) ? filePath : null;
}
