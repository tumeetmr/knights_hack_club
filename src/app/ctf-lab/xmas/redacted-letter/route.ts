import { NextResponse } from "next/server";
import { redactedLetterPdf } from "@/lib/ctf/xmas/puzzles";

// Christmas CTF "Redacted" (Forensics). A PDF where the launch code is covered by a black box, but the
// text is still in the file underneath. Select and copy it, or search the PDF for "KH{".
export function GET() {
  return new NextResponse(new Uint8Array(redactedLetterPdf()), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": 'inline; filename="santa-letter-redacted.pdf"',
      "cache-control": "no-store",
      "x-robots-tag": "noindex",
    },
  });
}
