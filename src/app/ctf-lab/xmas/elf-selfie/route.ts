import { NextResponse } from "next/server";
import { elfSelfiePng } from "@/lib/ctf/xmas/puzzles";

// Christmas CTF "Elf Selfie" (Forensics, warm-up). A snowman photo; the flag is in the PNG's metadata
// (a tEXt "Comment" chunk). Any metadata viewer shows it, and so does opening the file in a text editor.
export function GET() {
  return new NextResponse(new Uint8Array(elfSelfiePng()), {
    headers: {
      "content-type": "image/png",
      "content-disposition": 'inline; filename="elf-selfie.png"',
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}
