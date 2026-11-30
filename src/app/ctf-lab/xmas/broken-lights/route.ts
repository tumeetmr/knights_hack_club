import { brokenLights } from "@/lib/ctf/xmas/puzzles";
import { plain } from "../../_lib/xmas-page";

// Christmas CTF "Tangled Lights" (Coding). A string of bulbs: * is lit (1), - is off (0). Every 9 bulbs is
// one character: 8 bits of ASCII and a 9th "check" bulb to drop. Line breaks are only for display.
export function GET() {
  return plain(brokenLights().text);
}
