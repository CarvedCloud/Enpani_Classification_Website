import { expect, it } from "vitest";
import {
  createSession,
  checkSession,
  passwordMatches,
  createAttemptLimiter,
  sameOrigin,
} from "@/lib/preview/session";

const key = "test-fixture-with-at-least-32-characters";
it("validates password exactly and rejects forged, expired or rotated sessions", () => {
  const now = 1_000_000;
  expect(passwordMatches(key + " ", key)).toBe(false);
  expect(passwordMatches(key, key)).toBe(true);
  const token = createSession(key, now);
  expect(checkSession(token, key, now + 1)?.expiresAt).toBe(now + 3_600_000);
  expect(checkSession(token + "x", key, now)).toBeUndefined();
  expect(checkSession(token, key, now + 3_600_000)).toBeUndefined();
  expect(
    checkSession(token, "another-long-test-password-for-rotation", now),
  ).toBeUndefined();
});

it("throttles per client and caps aggregate password attempts", () => {
  const limit = createAttemptLimiter();
  for (let i = 0; i < 5; i++) expect(limit("client", 0)).toBe(true);
  expect(limit("client", 0)).toBe(false);
  for (let i = 0; i < 45; i++) expect(limit("other-" + i, 0)).toBe(true);
  expect(limit("new", 0)).toBe(false);
  expect(limit("client", 10 * 60 * 1000)).toBe(true);
});

it("rejects foreign or missing Origin", () => {
  const request = (origin?: string) =>
    new Request("https://enpani.example/api/private-preview", {
      method: "POST",
      headers: origin ? { origin } : {},
    });
  expect(sameOrigin(request("https://enpani.example"))).toBe(true);
  expect(sameOrigin(request("https://enpani.example.attacker.example"))).toBe(
    false,
  );
  expect(sameOrigin(request()).valueOf()).toBe(false);
  expect(
    sameOrigin(
      new Request("http://localhost:3000/api/private-preview", {
        headers: { host: "127.0.0.1:3000", origin: "http://127.0.0.1:3000" },
      }),
    ),
  ).toBe(true);
});
