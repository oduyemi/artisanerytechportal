import { NextRequest, NextResponse } from "next/server";
import { protectRoute } from "@/utils/route-guard";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  ) {
    return protectRoute(request, ["admin"]);
  }

  if (
    pathname === "/client" ||
    pathname.startsWith("/client/")
  ) {
    return protectRoute(request, ["user"]);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/client/:path*"],
};