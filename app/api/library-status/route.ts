import { NextResponse } from "next/server";
import { liveLibraryRepository } from "@/lib/data/live-library-repository";

export const dynamic = "force-dynamic";
export async function GET() {
  const { revision, syncedAt } = await liveLibraryRepository.get();
  return NextResponse.json(
    { revision, syncedAt },
    { headers: { "Cache-Control": "no-store" } },
  );
}
