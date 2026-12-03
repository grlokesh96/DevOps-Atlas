import { accessSync, constants } from "node:fs";
import { CONTENT_DIR } from "@/lib/content";
export const dynamic = "force-dynamic";
export function GET() {
  try { accessSync(CONTENT_DIR, constants.R_OK); return Response.json({ status: "ready" }); }
  catch { return Response.json({ status: "unavailable" }, { status: 503 }); }
}
