import { NextRequest } from "next/server";
import { flagFor } from "@/lib/ctf/xmas/flags";
import { clean, flagBlock, xmasPage } from "../../_lib/xmas-page";

// Christmas CTF "Naughty or Nice?" (Web, easy). The form sends a hidden field saying which list you're
// on, Base64-encoded. The server believes it. Players inspect the form, encode "nice" and send that instead.
const b64 = (s: string) => Buffer.from(s).toString("base64");

const form = (name: string) =>
  `<form class="card" method="get"><label for="name" style="font-weight:700">Your name</label><input id="name" name="name" maxlength="30" autocomplete="off" value="${clean(name, 30)}" required><input type="hidden" name="list" value="${b64("naughty")}"><button type="submit">Check Santa's list</button></form>`;

export function GET(req: NextRequest) {
  const name = (req.nextUrl.searchParams.get("name") ?? "").trim().slice(0, 30);
  const list = req.nextUrl.searchParams.get("list");
  const intro = `<p class="muted">North Pole · List Department</p><h1>🎅 Naughty or Nice?</h1><p>Type your name and the elves will check which list you're on.</p>`;

  if (!name || list === null) return xmasPage("Naughty or Nice?", intro + form(name));

  let decoded = "";
  try {
    decoded = Buffer.from(list, "base64").toString("utf8").trim().toLowerCase();
  } catch {}

  if (decoded === "nice") {
    return xmasPage(
      "Nice list!",
      `<h1>🎁 ${clean(name, 30)} is on the NICE list!</h1><p>The elves checked twice. Well, they checked what your browser told them.</p>${flagBlock(flagFor("naughty-or-nice"))}`,
    );
  }
  if (decoded === "naughty") {
    return xmasPage(
      "Naughty list",
      `<h1>🪨 Coal for ${clean(name, 30)}</h1><p>Santa's records say you're on the <b>naughty</b> list. Sorry!</p><p class="card muted">Funny thing: the elves never look up your name. They only read what the form sends them. Which list did the form say you were on?</p>${form(name)}`,
    );
  }
  return xmasPage(
    "Unknown list",
    `<h1>🤔 Which list?</h1><p>The elves decoded the list name and got <code>${clean(decoded || "(nothing readable)", 40)}</code>. They only know two lists.</p>${form(name)}`,
  );
}
