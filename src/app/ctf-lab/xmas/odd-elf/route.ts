import { oddElf } from "@/lib/ctf/xmas/puzzles";
import { plain } from "../../_lib/xmas-page";

// Christmas CTF "Odd Elf Out" (Coding, warm-up). Every badge is scanned twice (in and out) except one.
// Count each badge in the Console and find the one that shows up once.
export function GET() {
  return plain(oddElf().text);
}
