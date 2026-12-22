import { NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

// Lightweight route protection. Real permission checks still happen in the API.
export function proxy(request) {
  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set(
      "next",
      request.nextUrl.pathname + request.nextUrl.search
    );
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/funding",
    "/donation-requests/:id",
  ],
};
