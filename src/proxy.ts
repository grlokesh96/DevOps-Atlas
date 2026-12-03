import { NextRequest, NextResponse } from "next/server";
import { authorized, sameOrigin } from "./lib/admin-auth";

export function proxy(request: NextRequest) {
  if (!authorized(request.headers.get("authorization"), process.env.ADMIN_USERNAME, process.env.ADMIN_PASSWORD)) {
    return new NextResponse("Authentication required", { status: 401, headers: {
      "WWW-Authenticate": 'Basic realm="DevOps Atlas Admin", charset="UTF-8"',
      "Cache-Control": "no-store",
    } });
  }
  if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    const origin = process.env.ADMIN_ORIGIN || request.nextUrl.origin;
    if (!sameOrigin(request.headers.get("origin"), origin)) {
      return new NextResponse("Forbidden origin", { status: 403 });
    }
  }
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: ["/admin/:path*", "/api/content/:path*", "/api/upload/:path*", "/api/files/:path*"] };
