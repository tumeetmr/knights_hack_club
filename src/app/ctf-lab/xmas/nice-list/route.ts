import { niceList } from "@/lib/ctf/xmas/puzzles";
import { json } from "../../_lib/xmas-page";

// Christmas CTF "Checking It Twice" (Coding). Sort kids by good_deeds minus bad_deeds, highest first;
// the letters of the top kids spell the inside of the flag. Sorting by good_deeds alone gives nonsense.
export function GET() {
  return json({ list: "Santa's Nice List 2026", kids: niceList().list });
}
