const middleware = function (request) {
  const pathName = request.nextUrl.pathname;

  const isAdminRoute = pathName.startsWith("/admin") || pathName.startsWith("/api/content") || pathName.startsWith("/api/upload");

  if (!isAdminRoute) {
    return NextResponse.next();
  }

  const authToken = process.env.ADMIN_AUTH_TOKEN;

  if (!authToken) {
    return NextResponse.next();
  }

  const authHeader = request.headers.get("x-admin-token");
  if (!authHeader || authHeader !== authToken) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  return NextResponse.next();
};

middleware.config = {
  matcher: ["/admin/:*", "/api/content/:*", "/api/upload/:*"],
};

export default middleware;