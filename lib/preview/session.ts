import "server-only";
import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

export const PREVIEW_COOKIE = "enpani_private_preview";
export const PREVIEW_LIFETIME = 3600;
const MAX_AGE = PREVIEW_LIFETIME * 1000;
export const PRIVATE_CACHE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0, must-revalidate",
  "CDN-Cache-Control": "no-store",
  "Vercel-CDN-Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

export function previewPassword() {
  const value = process.env.PRIVATE_PREVIEW_PASSWORD;
  return value && value.length >= 32 && value.length <= 512 ? value : undefined;
}
const digest = (value: string) => createHash("sha256").update(value).digest();
export function passwordMatches(submitted: string, expected: string) {
  return timingSafeEqual(digest(submitted), digest(expected));
}

const sign = (payload: string, password: string) =>
  createHmac("sha256", password)
    .update("enpani-preview-v1:")
    .update(payload)
    .digest("base64url");

export function createSession(password: string, now = Date.now()) {
  const payload =
    String(now + MAX_AGE) + "." + randomBytes(24).toString("base64url");
  return payload + "." + sign(payload, password);
}

type PreviewSession = { expiresAt: number; id: string };
const revoked = new Map<string, number>();
export function checkSession(
  token?: string,
  password = previewPassword(),
  now = Date.now(),
): PreviewSession | undefined {
  if (!token || !password || !/^\d{1,16}\.[\w-]{32}\.[\w-]{43}$/.test(token))
    return;
  const [expiry, id, signature] = token.split(".") as [string, string, string];
  const expiresAt = Number(expiry);
  if (
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= now ||
    expiresAt - now > MAX_AGE ||
    (revoked.get(id) ?? 0) > now
  )
    return;
  if (
    !timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(sign(expiry + "." + id, password)),
    )
  )
    return;
  return { expiresAt, id };
}
export function revokeSession(session: PreviewSession) {
  for (const [id, until] of revoked)
    if (until <= Date.now()) revoked.delete(id);
  revoked.set(session.id, session.expiresAt);
}

export function sameOrigin(request: Request) {
  const source = request.headers.get("origin");
  const target = new URL(request.url);
  // Next's server URL can use the internal bind hostname (e.g. localhost)
  // even when the browser connects to 127.0.0.1 or a Vercel alias.
  const host = request.headers.get("host") ?? target.host;
  const protocol = process.env.VERCEL === "1" ? "https:" : target.protocol;
  return source === protocol + "//" + host;
}
export function createAttemptLimiter() {
  const clients = new Map<string, number>();
  let windowStart = -Infinity;
  let total = 0;
  return (client: string, now = Date.now()) => {
    if (now - windowStart >= 10 * 60 * 1000) {
      windowStart = now;
      total = 0;
      clients.clear();
    }
    const count = clients.get(client) ?? 0;
    if (count >= 5 || total >= 50) return false;
    clients.set(client, count + 1);
    total++;
    return true;
  };
}
