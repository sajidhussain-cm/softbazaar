import { NextResponse } from "next/server";
import { ADMIN_COOKIE, isValidSessionToken } from "./lib/admin-auth";

// Keeps the admin panel private: anyone without a valid session cookie is
// sent to /admin/login. The check is a signed token (see lib/admin-auth.js),
// verified here so no admin page is ever rendered for a signed-out visitor.
export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Storefront requests only need the path stamped (the store layout reads
  // it to light up the active category chip) — no auth work.
  if (!pathname.startsWith("/sb-desk-7f3k9x2")) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-pathname", pathname);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const token = request.cookies.get(ADMIN_COOKIE)?.value;
  const authed = await isValidSessionToken(token);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);
  const pass = () => NextResponse.next({ request: { headers: requestHeaders } });

  if (pathname === "/sb-desk-7f3k9x2/login") {
    if (authed) {
      const url = request.nextUrl.clone();
      url.pathname = "/sb-desk-7f3k9x2";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return pass();
  }

  if (!authed) {
    const url = request.nextUrl.clone();
    url.pathname = "/sb-desk-7f3k9x2/login";
    url.search = "";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  return pass();
}

export const config = {
  matcher: ["/sb-desk-7f3k9x2/:path*", "/", "/category/:path*", "/software/:path*", "/search", "/about", "/contact", "/privacy", "/terms", "/guides/:path*", "/compare/:path*", "/report"],
};
