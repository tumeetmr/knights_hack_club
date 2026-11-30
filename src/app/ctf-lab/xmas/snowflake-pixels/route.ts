import { NextResponse } from "next/server";
import { snowflakePng } from "@/lib/ctf/xmas/puzzles";

// Christmas CTF "Hidden in the Snow" (Forensics, hardest). Least-significant-bit steganography: the flag's
// bits sit in the lowest bit of each pixel's red value, left to right, top to bottom, 8 bits per character,
// ending with a zero byte. Players read the pixels with a <canvas> and getImageData in the Console.
export function GET() {
  return new NextResponse(new Uint8Array(snowflakePng()), {
    headers: { "content-type": "image/png", "cache-control": "no-store", "x-robots-tag": "noindex" },
  });
}
