import { NextResponse } from "next/server";
import { holidayCardSvg } from "@/lib/ctf/xmas/puzzles";

// Christmas CTF "Season's Greetings" (Forensics, easy). An SVG card: the flag is real text, drawn in the
// same colour as the background and then covered by the tree. SVG is just text, so Inspect or
// View Source shows it, and selecting everything (Ctrl/Cmd+A) can too.
export function GET() {
  return new NextResponse(holidayCardSvg(), {
    headers: { "content-type": "image/svg+xml; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
}
