import { NextResponse, type NextRequest } from "next/server";
import { loadBoard } from "@/lib/ctf/board";

/** Public, flag-free leaderboard snapshot the leaderboard page polls for live updates. ?board=event|all */
export async function GET(req: NextRequest) {
  try {
    return NextResponse.json(await loadBoard(req.nextUrl.searchParams.get("board")), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
