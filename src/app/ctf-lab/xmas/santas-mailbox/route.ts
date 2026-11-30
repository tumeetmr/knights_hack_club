import { posix } from "node:path";
import { NextRequest } from "next/server";
import { flagFor } from "@/lib/ctf/xmas/flags";
import { clean, xmasPage } from "../../_lib/xmas-page";

// Christmas CTF "Santa's Mailbox" (Web, hardest web). A letter viewer reads ?file= from a pretend folder.
// Path traversal with a twist: the "security fix" deletes "../" once, so "../" alone does nothing, but
// "....//" turns back into "../" after the deletion. Nothing touches the real filesystem; it's a fake tree.
const ROOT = "/north-pole/mailbox";

function files(): Record<string, string> {
  return {
    "/north-pole/mailbox/letter-from-ava.txt": "Dear Santa,\nI would like a telescope so I can see your sleigh.\nLove, Ava (age 8)",
    "/north-pole/mailbox/letter-from-noah.txt": "Dear Santa,\nPlease bring a robot kit. I promise to share it with my sister.\nNoah",
    "/north-pole/mailbox/letter-from-mia.txt": "Hi Santa!!\nHow do reindeer fly?? Also a guitar please.\n- Mia",
    "/north-pole/mailbox/README.txt": "Mailbox viewer v1.1\nChangelog: v1.1 security fix - we now remove \"../\" from file names, so nobody can leave the mailbox folder.",
    "/north-pole/workshop/toy-schedule.txt": "Dec 20: paint trains\nDec 21: test yo-yos\nDec 22: wrap everything\nDec 23: panic\nDec 24: launch",
    "/north-pole/workshop/elf-roster.txt": "Buddy, Jingle, Pepper, Sparkle, Twinkle, Holly, Tinsel",
    "/north-pole/santa/todo.txt": "- Check the list (twice)\n- Feed the reindeer\n- Move the launch code to private/ so the elves stop reading it",
    "/north-pole/santa/private/launch-code.txt": `SLEIGH LAUNCH CODE\n${flagFor("santas-mailbox")}`,
  };
}

/** Folder listing, or null when nothing is inside. */
function listDir(dir: string, all: Record<string, string>) {
  const prefix = dir === "/" ? "/" : `${dir}/`;
  const names = new Set<string>();
  for (const path of Object.keys(all)) {
    if (!path.startsWith(prefix)) continue;
    const rest = path.slice(prefix.length).split("/");
    names.add(rest.length > 1 ? `${rest[0]}/` : rest[0]);
  }
  return names.size ? [...names].sort() : null;
}

const page = (body: string) =>
  xmasPage(
    "Santa's Mailbox",
    `<p class="muted">North Pole · Mail room</p><h1>📬 Santa's Mailbox</h1><p>Read the letters kids sent to Santa this year.</p><div class="card"><a href="?file=letter-from-ava.txt">letter-from-ava.txt</a><br><a href="?file=letter-from-noah.txt">letter-from-noah.txt</a><br><a href="?file=letter-from-mia.txt">letter-from-mia.txt</a><br><a href="?file=README.txt">README.txt</a></div>${body}`,
  );

export function GET(req: NextRequest) {
  const requested = (req.nextUrl.searchParams.get("file") ?? "").slice(0, 200);
  if (!requested) return page("");

  // The "security fix": one pass of removing "../". Not recursive, so "....//" survives as "../".
  const filtered = requested.replaceAll("../", "");
  const path = posix.normalize(posix.join(ROOT, filtered)).replace(/\/+$/, "") || "/";
  const all = files();
  const shown = `<p class="muted" style="margin:0 0 8px">Opening <code>${clean(path, 200)}</code></p>`;

  if (all[path] !== undefined) return page(`<div class="card">${shown}<pre>${clean(all[path], 2000)}</pre></div>`);
  const listing = listDir(path, all);
  if (listing) {
    return page(`<div class="card">${shown}<p style="margin:0 0 6px">📁 This is a folder. Inside:</p><pre>${listing.map((n) => clean(n, 80)).join("\n")}</pre></div>`);
  }
  return page(`<div class="card">${shown}<p class="bad" style="margin:0">No such file.</p></div>`);
}
