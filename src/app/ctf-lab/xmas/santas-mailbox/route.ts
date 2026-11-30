import { posix } from "node:path";
import { NextRequest } from "next/server";
import { flagFor } from "@/lib/ctf/xmas/flags";
import { clean, emojiIcon, sitePage } from "../../_lib/xmas-page";

// Christmas CTF "Santa's Mailbox" (Web, hardest web). A letter viewer reads ?file= from a pretend folder.
// Path traversal with a twist: the "security fix" deletes "../" once, so "../" alone does nothing, but
// "....//" turns back into "../" after the deletion. Nothing touches the real filesystem; it's a fake tree.
// Dressed up as a webmail-style letter reader ("SleighMail").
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

const INBOX = [
  { file: "letter-from-ava.txt", from: "Ava (age 8)", subject: "A telescope please!", when: "Dec 2", color: "#f59e0b" },
  { file: "letter-from-noah.txt", from: "Noah", subject: "Robot kit (I will share)", when: "Dec 1", color: "#3b82f6" },
  { file: "letter-from-mia.txt", from: "Mia", subject: "How do reindeer fly??", when: "Nov 29", color: "#ec4899" },
  { file: "README.txt", from: "Mailroom IT", subject: "Mailbox viewer v1.1 – security fix", when: "Nov 20", color: "#16a34a" },
];

const css = `
*{box-sizing:border-box}
body{margin:0;font-family:"Google Sans",Roboto,"Segoe UI",system-ui,sans-serif;background:#f6f8fc;color:#1f1f1f;font-size:14px}
a{color:inherit;text-decoration:none}
.top{display:flex;align-items:center;gap:14px;padding:8px 16px;height:64px}
.logo{display:flex;align-items:center;gap:8px;font-size:22px;color:#444;min-width:200px}
.logo b{color:#c5221f}
.search{flex:1;max-width:720px;background:#e9eef6;border-radius:999px;padding:12px 18px;color:#5f6368}
.avatar{margin-left:auto;width:36px;height:36px;border-radius:50%;background:#c5221f;color:#fff;display:grid;place-items:center;font-weight:700}
.app{display:grid;grid-template-columns:230px 360px 1fr;gap:12px;padding:0 16px 16px;height:calc(100vh - 64px)}
@media (max-width:980px){.app{grid-template-columns:1fr;height:auto}.nav{display:none}}
.nav .compose{display:inline-flex;align-items:center;gap:10px;background:#c2e7ff;border-radius:16px;padding:16px 22px;font-weight:600;margin:4px 0 14px;color:#001d35}
.nav a.f{display:flex;justify-content:space-between;padding:6px 14px;border-radius:999px;margin:1px 0;color:#202124}
.nav a.f.on{background:#d3e3fd;font-weight:700}
.list,.read{background:#fff;border-radius:16px;overflow:auto}
.list h3,.read h3{margin:0;padding:14px 18px;font-size:13px;color:#5f6368;font-weight:500;border-bottom:1px solid #eee}
.item{display:grid;grid-template-columns:36px 1fr auto;gap:10px;padding:12px 16px;border-bottom:1px solid #f1f3f4;align-items:center}
.item:hover{background:#f2f6fc}
.item.on{background:#e8f0fe}
.item .dot{width:32px;height:32px;border-radius:50%;color:#fff;display:grid;place-items:center;font-weight:700}
.item b{display:block;font-size:14px}
.item span span{color:#5f6368;font-size:13px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.item small{color:#5f6368;font-size:12px}
.read{padding:0}
.path{font:12px ui-monospace,Menlo,monospace;background:#f1f3f4;color:#3c4043;padding:8px 18px;border-bottom:1px solid #eee;word-break:break-all}
.path code{color:#c5221f}
.paper{margin:20px;padding:28px 26px;border-radius:6px;background:#fffdf5;background-image:repeating-linear-gradient(#fffdf5 0 27px,#e6ecf7 27px 28px);box-shadow:0 1px 3px #0002;min-height:220px;background-position:0 7px}
.paper pre{margin:0;white-space:pre-wrap;word-break:break-word;font:18px/28px "Segoe Print","Bradley Hand","Comic Sans MS",cursive;color:#1e3a8a}
.paper.doc{background:#fff}
.paper.doc pre{font:14px/1.7 ui-monospace,Menlo,monospace;color:#1f1f1f}
.folder pre{font:14px/1.9 ui-monospace,Menlo,monospace;color:#1f1f1f}
.empty{display:grid;place-items:center;text-align:center;color:#5f6368;padding:60px 20px}
.empty div{font-size:56px}
.bad{color:#c5221f;font-weight:600}
.subject{font-size:22px;padding:18px 20px 0;margin:0}
.from{padding:4px 20px;color:#5f6368}
`;

const page = (body: string, active = "") =>
  sitePage({
    title: "Inbox - santa@northpole.mail - SleighMail",
    head: emojiIcon("📬"),
    css,
    body: `<div class="top"><div class="logo">📬 Sleigh<b>Mail</b></div><div class="search">🔍 Search letters</div><div class="avatar">S</div></div>
<div class="app"><nav class="nav"><span class="compose">✏️ Compose</span><a class="f on" href="?"><span>📥 Letters to Santa</span><span>${INBOX.length}</span></a><a class="f" href="?"><span>⭐ Starred</span></a><a class="f" href="?"><span>🎁 Wishlists</span><span>2.1bn</span></a><a class="f" href="?"><span>🪨 Naughty</span></a><a class="f" href="?"><span>🗑️ Trash</span></a></nav>
<section class="list"><h3>Letters to Santa · /north-pole/mailbox</h3>${INBOX.map(
      (m) =>
        `<a class="item${m.file === active ? " on" : ""}" href="?file=${m.file}"><span class="dot" style="background:${m.color}">${m.from[0]}</span><span><b>${m.from}</b><span>${m.subject}</span></span><small>${m.when}</small></a>`,
    ).join("")}</section>
<section class="read">${body || `<div class="empty"><div>📭</div><p>Select a letter to read it.</p></div>`}</section></div>`,
  });

export function GET(req: NextRequest) {
  const requested = (req.nextUrl.searchParams.get("file") ?? "").slice(0, 200);
  if (!requested) return page("");

  // The "security fix": one pass of removing "../". Not recursive, so "....//" survives as "../".
  const filtered = requested.replaceAll("../", "");
  const path = posix.normalize(posix.join(ROOT, filtered)).replace(/\/+$/, "") || "/";
  const all = files();
  const shown = `<div class="path">Opening <code>${clean(path, 200)}</code></div>`;
  const mail = INBOX.find((m) => `${ROOT}/${m.file}` === path);
  const name = clean(path.split("/").pop() || "/", 80);

  if (all[path] !== undefined) {
    const head = mail
      ? `<h2 class="subject">${mail.subject}</h2><p class="from">From <b>${mail.from}</b> · ${mail.when}</p>`
      : `<h2 class="subject">${name}</h2><p class="from">Attachment · plain text</p>`;
    const kind = path.endsWith("/README.txt") || !mail ? "paper doc" : "paper";
    return page(`${shown}${head}<div class="${kind}"><pre>${clean(all[path], 2000)}</pre></div>`, mail?.file);
  }
  const listing = listDir(path, all);
  if (listing) {
    return page(`${shown}<h2 class="subject">📁 ${name}</h2><p class="from">This is a folder. Inside:</p><div class="paper doc folder"><pre>${listing.map((n) => clean(n, 80)).join("\n")}</pre></div>`);
  }
  return page(`${shown}<div class="empty"><div>📭</div><p class="bad">No such file.</p></div>`);
}
