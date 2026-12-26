import { NextResponse, type NextRequest } from "next/server";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE", "OPTIONS"]);

function isAllowedOrigin(request: NextRequest): boolean {
  const originHeader = request.headers.get("origin");
  const secFetchSite = request.headers.get("sec-fetch-site");

  if (secFetchSite === "cross-site") {
    return false;
  }

  if (!originHeader) {
    // Allow non-browser / same-origin requests that do not carry a cross-site Origin header
    return true;
  }

  let originHost: string;
  try {
    originHost = new URL(originHeader).host.toLowerCase();
  } catch {
    return false;
  }

  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim().toLowerCase();
  const hostHeader = request.headers.get("host")?.trim().toLowerCase();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  let configuredHost = "";
  if (siteUrl) {
    try {
      configuredHost = new URL(siteUrl).host.toLowerCase();
    } catch {
      configuredHost = "";
    }
  }

  return originHost === forwardedHost || originHost === hostHeader || (Boolean(configuredHost) && originHost === configuredHost);
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/") && MUTATING_METHODS.has(request.method.toUpperCase())) {
    if (!isAllowedOrigin(request)) {
      return NextResponse.json({ error: "Cross-origin API request rejected." }, { status: 403 });
    }
    if (request.method.toUpperCase() === "OPTIONS") {
      return new NextResponse(null, { status: 204 });
    }
  }

  if (pathname.startsWith("/admin") || pathname.startsWith("/account")) {
    const hasLocalSession = Boolean(request.cookies.get("tdd_session")?.value);
    const hasSupabaseSession = request.cookies
      .getAll()
      .some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));

    if (!hasLocalSession && !hasSupabaseSession) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*", "/api/:path*"],
};
