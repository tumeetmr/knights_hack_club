import { cookieLedger } from "@/lib/ctf/xmas/puzzles";
import { plain } from "../../_lib/xmas-page";

// Christmas CTF "Cookie Count" (Coding, easy). 600 log lines: add what elves baked, subtract what the
// Grinch stole. Too many to add up by hand, so a few lines of JavaScript (or Python) does it.
export function GET() {
  return plain(cookieLedger().text);
}
