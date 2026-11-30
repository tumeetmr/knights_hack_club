import { NextRequest } from "next/server";
import { reindeerMaze } from "@/lib/ctf/xmas/puzzles";
import { tooMany } from "@/lib/rate-limit";
import { flagBlock, plain, xmasPage } from "../../_lib/xmas-page";

// Christmas CTF "Rudolph's Shortcut" (Coding). The maze has loops, so the answer is the length of the
// shortest path (breadth-first search). Answers are checked here, rate-limited so guessing isn't practical.
export function GET(req: NextRequest) {
  const maze = reindeerMaze();
  if (req.nextUrl.searchParams.get("format") === "txt") return plain(maze.text);

  const answer = (req.nextUrl.searchParams.get("steps") ?? "").trim();
  const intro = `<p class="muted">North Pole · Reindeer stables</p><h1>🦌 Rudolph's Shortcut</h1><p>Rudolph needs the <b>shortest</b> way from <code>S</code> to <code>E</code> through the snowy maze. He moves up, down, left or right, one square at a time, and can't go through walls (<code>#</code>).</p><p><a class="btn ghost" href="?format=txt">Open the maze (text)</a></p>`;
  const form = `<form class="card" method="get"><label for="steps" style="font-weight:700">How many steps is the shortest path?</label><input id="steps" name="steps" inputmode="numeric" autocomplete="off"><button type="submit">Tell Rudolph</button></form>`;

  if (!answer) return xmasPage("Rudolph's Shortcut", intro + form);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (tooMany(`xmas-maze:${ip}`, 10, 60_000)) {
    return xmasPage("Rudolph's Shortcut", `${intro}<p class="card bad">🐢 Rudolph is tired of guesses. Wait a minute and try again.</p>${form}`, { status: 429 });
  }
  if (Number(answer) === maze.steps) {
    return xmasPage("Rudolph's Shortcut", `<h1>🦌🔴 That's the one!</h1><p>${maze.steps} steps. Rudolph will be home in time for cocoa.</p>${flagBlock(maze.flag)}`);
  }
  return xmasPage("Rudolph's Shortcut", `${intro}<p class="card bad">❄️ Rudolph tried that and it isn't the shortest path. (Moving from one square to the next counts as one step.)</p>${form}`);
}
