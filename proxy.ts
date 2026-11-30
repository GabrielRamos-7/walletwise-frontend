import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function proxy(request: NextRequest) {
    // Optimistic check only (no DB round-trip) since the auth server
    // (and its session store) now lives in the separate API project.
    const sessionCookie = getSessionCookie(request);

    if (!sessionCookie) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    return NextResponse.next();
}

export const config = {
  // Protect every page. Excluded: the public auth pages (login, register,
  // password reset, e-mail verification),
  // API routes, Next internals, and static assets.
  matcher: [
    "/((?!login|register|esqueceu-senha|verificar-email|api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
