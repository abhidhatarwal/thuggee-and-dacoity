import { NextResponse } from "next/server";
import { checkRateLimitAsync, hashIpAddress } from "@/lib/security";
import { authenticateWithPassword, SESSION_COOKIE_NAME, UI_AUTH_COOKIE_NAME } from "@/lib/services/auth";
import { loginSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const ipLimit = await checkRateLimitAsync(`login:ip:${hashIpAddress(ip)}`, 50, 60_000);
  if (!ipLimit.allowed) {
    return NextResponse.json({ error: "Too many login attempts. Please wait a minute." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Validation failed." }, { status: 400 });
  }

  const acctLimit = await checkRateLimitAsync(
    `login:acct:${hashIpAddress(`${ip}:${parsed.data.email.trim().toLowerCase()}`)}`,
    10,
    60_000
  );
  if (!acctLimit.allowed) {
    return NextResponse.json({ error: "Too many login attempts for this account. Please wait a minute." }, { status: 429 });
  }

  const auth = await authenticateWithPassword(parsed.data.email, parsed.data.password);
  if (!auth.success) {
    return NextResponse.json({ error: auth.error }, { status: 401 });
  }

  const isHttps =
    process.env.NODE_ENV === "production" ||
    req.url.startsWith("https://") ||
    req.headers.get("x-forwarded-proto") === "https";
  const res = NextResponse.json({ user: auth.user });
  res.cookies.set(UI_AUTH_COOKIE_NAME, "1", {
    httpOnly: false,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  if (auth.token) {
    res.cookies.set(SESSION_COOKIE_NAME, auth.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }
  return res;
}
