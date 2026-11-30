import { presentCount } from "@/lib/ctf/xmas/puzzles";
import { plain } from "../../_lib/xmas-page";

// Christmas CTF "Count the Presents" (Coding, warm-up). 1,200 emoji in Santa's sack; count the 🎁.
// Too many to count by eye, so one line in the Console does it: text.split("🎁").length - 1.
export function GET() {
  return plain(presentCount().text);
}
