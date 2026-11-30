import { workshopLogs } from "@/lib/ctf/xmas/puzzles";
import { plain } from "../../_lib/xmas-page";

// Christmas CTF "Who Opened the Vault?" (Forensics, warm-up). 700 lines of door logs. Search for the Grinch;
// his last, successful request carries the flag URL-encoded (%7B and %7D), so decode it.
export function GET() {
  return plain(workshopLogs());
}
