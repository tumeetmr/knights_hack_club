import { NextResponse } from "next/server";
import { notAPresentZip } from "@/lib/ctf/xmas/puzzles";

// Christmas CTF "Not a Picture" (Forensics). "present.png" won't open as an image because it's really a
// ZIP archive (it starts with the bytes "PK"). Rename it to .zip and open it, no extra software needed.
export function GET() {
  return new NextResponse(new Uint8Array(notAPresentZip()), {
    headers: {
      "content-type": "application/octet-stream",
      "content-disposition": 'attachment; filename="present.png"',
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}
