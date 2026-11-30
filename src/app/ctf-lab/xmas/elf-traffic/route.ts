import { NextResponse } from "next/server";
import { elfTrafficHar } from "@/lib/ctf/xmas/puzzles";

// Christmas CTF "Elf Traffic" (Forensics). A HAR file (a recording of everything a browser loaded). The
// naughty-list backup download is stored in it as Base64 of a gzip file; decode both to read the flag.
export function GET() {
  return new NextResponse(JSON.stringify(elfTrafficHar(), null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": 'attachment; filename="elfnet-session.har"',
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}
