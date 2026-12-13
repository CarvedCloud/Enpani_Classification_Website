import { NextResponse } from "next/server";
import { liveLibraryRepository } from "@/lib/data/live-library-repository";
import { librarySyncWarning } from "@/lib/data/google/live-enpani-library";

export const dynamic = "force-dynamic";
export async function GET() {
  const { revision, syncedAt } = await liveLibraryRepository.get();
  return NextResponse.json(
    { revision, syncedAt, syncWarning: librarySyncWarning(syncedAt) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
