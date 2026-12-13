import { NextRequest, NextResponse } from "next/server";
import {
  checkSession,
  PREVIEW_COOKIE,
  PRIVATE_CACHE_HEADERS,
  sameOrigin,
} from "@/lib/preview/session";
import { syncLibraryNow } from "@/lib/data/google/live-enpani-library";

export const maxDuration = 45;
const reply = (status: number, body: object) =>
  NextResponse.json(body, { status, headers: PRIVATE_CACHE_HEADERS });

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return reply(403, {});
  if (!checkSession(request.cookies.get(PREVIEW_COOKIE)?.value))
    return reply(401, {});
  const pending = syncLibraryNow();
  if (!pending) {
    const response = reply(429, {});
    response.headers.set("Retry-After", "60");
    return response;
  }
  try {
    return reply(200, await pending);
  } catch {
    return reply(503, {
      error: "Sync failed. The last successful snapshot was kept.",
    });
  }
}
