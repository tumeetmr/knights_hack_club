import { NextRequest } from "next/server";
import { flagFor } from "@/lib/ctf/xmas/flags";
import { pick, rng } from "@/lib/ctf/xmas/secret";
import { json } from "../../../_lib/xmas-page";

// Christmas CTF "Gift Registry API" (Web). Two classic API bugs in a row:
//  1. Any gift can be read by id, not just your own (IDOR). Santa's gift is #1, the first ever registered.
//  2. Unwrapping checks the "user" you put in the request body, so you can just say you're santa.
// Players need fetch() with method POST and a JSON body, which teaches how real API calls work.
const BASE = "/ctf-lab/xmas/gift-api";
const ME = "elf_buddy";
const MY_GIFT = 1204;
const MAX_ID = 1300;

const ELVES = ["elf_jingle", "elf_pepper", "elf_sparkle", "elf_twinkle", "elf_holly", "elf_tinsel", "elf_cocoa", "elf_pip", "mrs_claus", "rudolph"];
const TOYS = ["Wool socks", "A yo-yo", "Hot cocoa mix", "A tiny sled", "Candy canes", "A snow globe", "Mittens", "A puzzle", "A toy train", "Gingerbread kit"];

function gift(id: number) {
  if (id === 1) {
    return { id, from: "mrs_claus", to: "santa", label: "The very first gift. Santa only!", wrapped: true, unwrap: `POST ${BASE}/gifts/1/unwrap` };
  }
  if (id === MY_GIFT) return { id, from: "elf_jingle", to: ME, label: "Wool socks (again)", wrapped: true, unwrap: `POST ${BASE}/gifts/${id}/unwrap` };
  const r = rng(`gift:${id}`);
  return { id, from: pick(r, ELVES), to: pick(r, ELVES), label: pick(r, TOYS), wrapped: true, unwrap: `POST ${BASE}/gifts/${id}/unwrap` };
}

const findGift = (raw: string | undefined) => {
  const id = Number(raw);
  return Number.isInteger(id) && id >= 1 && id <= MAX_ID ? gift(id) : null;
};

export async function GET(_req: NextRequest, { params }: RouteContext<"/ctf-lab/xmas/gift-api/[[...path]]">) {
  const path = (await params).path ?? [];

  if (path.length === 0) {
    return json({
      api: "North Pole Gift Registry",
      version: "2.4",
      logged_in_as: ME,
      endpoints: {
        "GET /gifts/mine": `${BASE}/gifts/mine`,
        "GET /gifts/{id}": `${BASE}/gifts/{id}`,
        "POST /gifts/{id}/unwrap": `${BASE}/gifts/{id}/unwrap   (JSON body: {"user": "your username"})`,
      },
      note: "Gifts can only be unwrapped by the user they're addressed to.",
    });
  }
  if (path[0] !== "gifts") return json({ error: "Unknown endpoint. Try the API home.", home: BASE }, 404);
  if (path.length === 2 && path[1] === "mine") return json({ user: ME, gifts: [gift(MY_GIFT)] });
  if (path.length === 2) {
    const g = findGift(path[1]);
    return g ? json(g) : json({ error: `No gift with id "${path[1].slice(0, 12)}". Gift ids start at 1.` }, 404);
  }
  if (path.length === 3 && path[2] === "unwrap") {
    return json({ error: "Unwrapping needs a POST request, not GET. Your browser's address bar can only send GET." }, 405, { allow: "POST" });
  }
  return json({ error: "Unknown endpoint. Try the API home.", home: BASE }, 404);
}

export async function POST(req: NextRequest, { params }: RouteContext<"/ctf-lab/xmas/gift-api/[[...path]]">) {
  const path = (await params).path ?? [];
  if (!(path.length === 3 && path[0] === "gifts" && path[2] === "unwrap")) {
    return json({ error: "Only POST /gifts/{id}/unwrap accepts POST." }, 404);
  }
  const g = findGift(path[1]);
  if (!g) return json({ error: `No gift with id "${path[1].slice(0, 12)}".` }, 404);

  let body: unknown;
  try {
    body = JSON.parse((await req.text()).slice(0, 2000));
  } catch {
    return json({ error: 'The body must be JSON, like {"user": "elf_buddy"}. Did you JSON.stringify it?' }, 400);
  }
  const user = body && typeof body === "object" && "user" in body ? String((body as { user: unknown }).user).slice(0, 30) : "";
  if (!user) return json({ error: 'Tell us who you are: {"user": "..."}' }, 400);

  if (user !== g.to) {
    return json({ error: `This gift is addressed to "${g.to}". You said you are "${user}", so you can't unwrap it.` }, 403);
  }
  if (g.id === 1) return json({ unwrapped: true, inside: "A golden ticket with writing on it", flag: flagFor("gift-api") });
  return json({ unwrapped: true, inside: g.label });
}
