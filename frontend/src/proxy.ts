import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, isLockedPath } from "@/config/access";

/**
 * Optimistic check only: visitors with no login cookie are sent to /login and brought back afterwards.
 * The real protection is the layout of each locked area (requireMember / requireAdmin) and the API itself.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (!isLockedPath(pathname) || request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?next=${encodeURIComponent(pathname + search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Everything except assets and internal paths; isLockedPath() decides what is locked.
  matcher: ["/((?!_next/|api-proxy/|go/|images/|.*\\..*).*)"],
};
