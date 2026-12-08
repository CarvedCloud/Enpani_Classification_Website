import { revalidateTag } from "next/cache";

import { LIVE_LIBRARY_CACHE_TAG } from "@/lib/data/google/live-enpani-library";
import { isValidRevalidationSecret } from "@/lib/data/google/revalidation-auth";

export const runtime = "nodejs";

function authorizationSecret(request: Request): string | null {
  const authorization = request.headers.get("authorization");
  return authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : null;
}

export async function POST(request: Request) {
  if (!process.env.REVALIDATION_SECRET) {
    return Response.json(
      { revalidated: false, message: "Revalidation is not configured." },
      { status: 503 },
    );
  }

  if (!isValidRevalidationSecret(authorizationSecret(request))) {
    return Response.json(
      { revalidated: false, message: "Unauthorized." },
      { status: 401 },
    );
  }

  // All snapshot consumers render dynamically (including the sitemap).
  // Expiring path entries can bypass the last-good stale tag during an outage.
  revalidateTag(LIVE_LIBRARY_CACHE_TAG, "max");

  return Response.json({ revalidated: true });
}
