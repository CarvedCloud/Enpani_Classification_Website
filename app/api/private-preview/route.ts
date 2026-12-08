import { NextRequest, NextResponse } from "next/server";
import {
  checkSession,
  createAttemptLimiter,
  createSession,
  passwordMatches,
  previewPassword,
  PREVIEW_COOKIE,
  PREVIEW_LIFETIME,
  PRIVATE_CACHE_HEADERS,
  revokeSession,
  sameOrigin,
} from "@/lib/preview/session";

const limit = createAttemptLimiter();
const reply = (status: number, data: object = {}) =>
  NextResponse.json(data, { status, headers: PRIVATE_CACHE_HEADERS });

export async function GET(request: NextRequest) {
  const session = checkSession(request.cookies.get(PREVIEW_COOKIE)?.value);
  return session ? reply(200, { expiresAt: session.expiresAt }) : reply(401);
}

async function readPassword(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return;
  let received = 0;
  const decoder = new TextDecoder();
  let value = "";
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      received += chunk.value.byteLength;
      if (received > 4096) {
        await reader.cancel();
        return;
      }
      value += decoder.decode(chunk.value, { stream: true });
    }
    const parsed = JSON.parse(value + decoder.decode()) as {
      password?: unknown;
    } | null;
    return typeof parsed?.password === "string" ? parsed.password : undefined;
  } catch {
    return;
  }
}

function setCookie(
  response: NextResponse,
  request: NextRequest,
  token: string,
  maxAge: number,
) {
  response.cookies.set(PREVIEW_COOKIE, token, {
    path: "/",
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.VERCEL === "1" || request.nextUrl.protocol === "https:",
    maxAge,
  });
  return response;
}

export async function POST(request: NextRequest) {
  if (
    !sameOrigin(request) ||
    !request.headers.get("content-type")?.startsWith("application/json")
  )
    return reply(403);
  const expected = previewPassword();
  if (!expected) return reply(503);
  // Vercel supplies this header. Outside Vercel, share one conservative bucket.
  const client = (
    request.headers.get("x-vercel-forwarded-for") ?? "unknown"
  ).slice(0, 64);
  if (!limit(client)) {
    const response = reply(429);
    response.headers.set("Retry-After", "600");
    return response;
  }
  const submitted = await readPassword(request);
  if (submitted === undefined || !passwordMatches(submitted, expected))
    return reply(401);
  return setCookie(
    reply(200),
    request,
    createSession(expected),
    PREVIEW_LIFETIME,
  );
}

export async function DELETE(request: NextRequest) {
  if (!sameOrigin(request)) return reply(403);
  const session = checkSession(request.cookies.get(PREVIEW_COOKIE)?.value);
  if (session) revokeSession(session);
  return setCookie(reply(200), request, "", 0);
}
