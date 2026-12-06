import { act, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { LibraryRefresh } from "@/components/layout/library-refresh";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  refresh.mockReset();
});
it("updates the visible timestamp after successful sync even if content revision is unchanged", async () => {
  vi.useFakeTimers();
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue({
        ok: true,
        json: async () => ({
          revision: "same",
          syncedAt: "2026-12-06T02:00:00Z",
        }),
      }),
  );
  render(<LibraryRefresh revision="same" syncedAt="2026-12-06T01:00:00Z" />);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(60000);
  });
  expect(refresh).toHaveBeenCalledOnce();
});
it("leaves pages and playback alone on refresh failure or unchanged status", async () => {
  vi.useFakeTimers();
  const fetcher = vi
    .fn()
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValue({
      ok: true,
      json: async () => ({
        revision: "same",
        syncedAt: "2026-12-06T01:00:00Z",
      }),
    });
  vi.stubGlobal("fetch", fetcher);
  render(<LibraryRefresh revision="same" syncedAt="2026-12-06T01:00:00Z" />);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(120000);
  });
  expect(refresh).not.toHaveBeenCalled();
});
