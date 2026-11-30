import { NextRequest } from "next/server";
import { flagFor } from "@/lib/ctf/xmas/flags";
import { pick, rng } from "@/lib/ctf/xmas/secret";
import { emojiIcon, json as rawJson, sitePage } from "../../../_lib/xmas-page";

// Christmas CTF "Gift Registry API" (Web). Two classic API bugs in a row:
//  1. Any gift can be read by id, not just your own (IDOR). Santa's gift is #1, the first ever registered.
//  2. Unwrapping checks the "user" you put in the request body, so you can just say you're santa.
// Players need fetch() with method POST and a JSON body, which teaches how real API calls work.
// The API home is a developer portal (like a real public API's docs); every other path is plain JSON.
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

// Real APIs send request ids and rate-limit headers; it makes the responses feel less like a toy.
const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  rawJson(data, status, {
    "x-request-id": `req_${Math.random().toString(36).slice(2, 12)}`,
    "x-ratelimit-limit": "1225",
    "x-api-version": "2026-12-01",
    ...headers,
  });

const findGift = (raw: string | undefined) => {
  const id = Number(raw);
  return Number.isInteger(id) && id >= 1 && id <= MAX_ID ? gift(id) : null;
};

export async function GET(_req: NextRequest, { params }: RouteContext<"/ctf-lab/xmas/gift-api/[[...path]]">) {
  const path = (await params).path ?? [];

  if (path.length === 0) return portal();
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

const portalCss = `
*{box-sizing:border-box}
body{margin:0;font-family:Inter,-apple-system,"Segoe UI",system-ui,sans-serif;color:#1a1f36;background:#fff;font-size:15px;line-height:1.6}
code,pre,.mono{font-family:"SF Mono",ui-monospace,Menlo,Consolas,monospace}
a{color:#c0262d}
.top{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:16px;padding:12px 20px;border-bottom:1px solid #e3e8ee;background:#ffffffee;backdrop-filter:blur(8px);flex-wrap:wrap}
.logo{font-weight:800;display:flex;align-items:center;gap:8px;color:#1a1f36;text-decoration:none}
.logo i{font-style:normal;background:#c0262d;color:#fff;border-radius:8px;width:28px;height:28px;display:grid;place-items:center}
.logo span{font-weight:500;color:#697386}
.top nav{display:flex;gap:16px;font-size:14px;margin-left:auto;flex-wrap:wrap}
.top nav a{color:#3c4257;text-decoration:none}
.key{font-size:12px;background:#f6f8fa;border:1px solid #e3e8ee;border-radius:999px;padding:4px 10px;color:#3c4257}
.key b{color:#0e9f6e}
.layout{display:grid;grid-template-columns:220px 1fr;max-width:1200px;margin:0 auto}
@media (max-width:860px){.layout{grid-template-columns:1fr}.side{display:none}}
.side{border-right:1px solid #e3e8ee;padding:24px 16px;position:sticky;top:53px;align-self:start;height:calc(100vh - 53px);overflow:auto;font-size:14px}
.side h4{margin:16px 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:.6px;color:#8792a2}
.side a{display:block;padding:4px 8px;border-radius:6px;color:#3c4257;text-decoration:none}
.side a:hover{background:#f6f8fa}
.content{padding:28px 32px 60px;min-width:0}
@media (max-width:860px){.content{padding:20px 16px 48px}}
h1{font-size:30px;margin:0 0 6px}
h2{font-size:21px;margin:40px 0 8px;padding-top:12px;border-top:1px solid #e3e8ee}
.lead{color:#4f566b;font-size:17px;margin:0 0 20px}
.callout{background:#fff8e6;border:1px solid #f5d48a;border-radius:10px;padding:12px 14px;font-size:14px;margin:16px 0}
.endpoint{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-top:12px}
@media (max-width:1000px){.endpoint{grid-template-columns:1fr}}
.verb{display:inline-block;font:700 11px ui-monospace,Menlo,monospace;padding:3px 7px;border-radius:5px;margin-right:8px;vertical-align:2px}
.get{background:#e3f9ee;color:#0e7a4f}.post{background:#e8efff;color:#2f54d8}
.path{font:600 15px ui-monospace,Menlo,monospace}
table{width:100%;border-collapse:collapse;font-size:14px;margin:8px 0}
th,td{text-align:left;padding:8px 6px;border-bottom:1px solid #e3e8ee;vertical-align:top}
th{font-size:12px;color:#697386;text-transform:uppercase;letter-spacing:.5px}
td code{background:#f6f8fa;padding:1px 6px;border-radius:4px;font-size:13px}
.req{color:#c0262d;font-size:11px;font-weight:700;text-transform:uppercase}
pre.code{background:#1a1f36;color:#e3e8ee;border-radius:10px;padding:14px 16px;font-size:13px;overflow:auto;margin:0}
pre.code .k{color:#ff9e64}.code .s{color:#9ece6a}.code .c{color:#6b7394}
.panel-h{display:flex;justify-content:space-between;background:#2a3050;color:#a3acc8;font-size:12px;padding:6px 14px;border-radius:10px 10px 0 0}
.panel-h+pre.code{border-radius:0 0 10px 10px}
.explorer{border:1px solid #e3e8ee;border-radius:12px;overflow:hidden;margin-top:12px}
.explorer form{display:flex;gap:8px;padding:12px;background:#f6f8fa;border-bottom:1px solid #e3e8ee;flex-wrap:wrap}
.explorer select,.explorer input{font:14px ui-monospace,Menlo,monospace;border:1px solid #cfd7df;border-radius:8px;padding:9px 10px;min-height:40px;background:#fff}
.explorer input{flex:1;min-width:180px}
.explorer button{font:inherit;font-weight:700;background:#c0262d;color:#fff;border:0;border-radius:8px;padding:9px 16px;min-height:40px;cursor:pointer}
.explorer .out{margin:0;border-radius:0;min-height:120px;max-height:360px}
.status{font:12px ui-monospace,Menlo,monospace;padding:6px 12px;color:#697386;border-bottom:1px solid #e3e8ee}
footer{border-top:1px solid #e3e8ee;color:#8792a2;font-size:13px;padding:20px 32px}
`;

function portal() {
  const url = (p: string) => `${BASE}${p}`;
  return sitePage({
    title: "Gift Registry API · North Pole Developers",
    head: emojiIcon("🎁"),
    css: portalCss,
    body: `<div class="top"><a class="logo" href="${BASE}"><i>🎁</i>North Pole <span>Developers</span></a><nav><a href="#intro">Docs</a><a href="#ref">API reference</a><a href="#explorer">Explorer</a><a href="#changelog">Changelog</a></nav><span class="key">Signed in as <b>${ME}</b></span></div>
<div class="layout"><aside class="side"><h4>Get started</h4><a href="#intro">Introduction</a><a href="#auth">Authentication</a><a href="#errors">Errors</a><h4>Gifts</h4><a href="#mine">List my gifts</a><a href="#get">Retrieve a gift</a><a href="#unwrap">Unwrap a gift</a><h4>Tools</h4><a href="#explorer">API explorer</a><a href="#changelog">Changelog</a></aside>
<div class="content">
<h1 id="intro">Gift Registry API</h1>
<p class="lead">Every present at the North Pole is registered here, from the very first gift ever wrapped (#1) to this year's ${MAX_ID.toLocaleString("en-US")}th. Use the API to look up gifts and unwrap the ones addressed to you.</p>
<table><tr><th>Base URL</th><th>Version</th><th>Format</th></tr><tr><td><code>${BASE}</code></td><td><code>v2.4</code></td><td>JSON</td></tr></table>

<h2 id="auth">Authentication</h2>
<p>You are signed in to the developer portal as <code>${ME}</code>. Read requests (GET) don't need anything extra.</p>
<p>To unwrap, tell the registry who you are by sending your username in the JSON request body. The registry will only unwrap a gift if that user matches the gift's <code>to</code> field.</p>
<div class="callout">🔐 <b>Security note from Elf IT:</b> gifts are private. Please only look at gifts addressed to you. (We haven't gotten around to enforcing this yet.)</div>

<h2 id="errors">Errors</h2>
<table><tr><th>Status</th><th>Meaning</th></tr><tr><td><code>400</code></td><td>Your body isn't valid JSON, or is missing <code>user</code>.</td></tr><tr><td><code>403</code></td><td>The gift isn't addressed to the user you sent.</td></tr><tr><td><code>404</code></td><td>No such gift or endpoint.</td></tr><tr><td><code>405</code></td><td>Wrong HTTP method (e.g. GET on an unwrap URL).</td></tr></table>

<h2 id="ref">API reference</h2>
<div id="mine" class="endpoint"><div><p><span class="verb get">GET</span><span class="path">/gifts/mine</span></p><p>Lists the gifts addressed to the signed-in user.</p><p><a href="${url("/gifts/mine")}">Open in browser ↗</a></p></div>
<div><div class="panel-h"><span>Response</span><span>200</span></div><pre class="code">{
  <span class="k">"user"</span>: <span class="s">"${ME}"</span>,
  <span class="k">"gifts"</span>: [ { <span class="k">"id"</span>: ${MY_GIFT}, ... } ]
}</pre></div></div>

<div id="get" class="endpoint"><div><p><span class="verb get">GET</span><span class="path">/gifts/{id}</span></p><p>Retrieves a single gift by its numeric id.</p><table><tr><th>Param</th><th>Description</th></tr><tr><td><code>id</code> <span class="req">required</span></td><td>Integer from 1 to ${MAX_ID}. Ids are given out in order, so #1 is the oldest gift.</td></tr></table><p><a href="${url(`/gifts/${MY_GIFT}`)}">Try with your gift ↗</a></p></div>
<div><div class="panel-h"><span>Response</span><span>200</span></div><pre class="code">{
  <span class="k">"id"</span>: ${MY_GIFT},
  <span class="k">"from"</span>: <span class="s">"elf_jingle"</span>,
  <span class="k">"to"</span>: <span class="s">"${ME}"</span>,
  <span class="k">"label"</span>: <span class="s">"Wool socks (again)"</span>,
  <span class="k">"wrapped"</span>: <span class="k">true</span>
}</pre></div></div>

<div id="unwrap" class="endpoint"><div><p><span class="verb post">POST</span><span class="path">/gifts/{id}/unwrap</span></p><p>Unwraps a gift and returns what's inside.</p><table><tr><th>Body field</th><th>Description</th></tr><tr><td><code>user</code> <span class="req">required</span></td><td>Your username. Must match the gift's <code>to</code>.</td></tr></table><p>Your browser's address bar can only send GET requests. Use <code>fetch()</code> in the DevTools Console, or any HTTP client.</p></div>
<div><div class="panel-h"><span>JavaScript (Console)</span><span>fetch</span></div><pre class="code">fetch(<span class="s">'${url(`/gifts/${MY_GIFT}/unwrap`)}'</span>, {
  method: <span class="s">'POST'</span>,
  body: JSON.stringify({ user: <span class="s">'${ME}'</span> })
})
  .then(r =&gt; r.json())
  .then(console.log)
<span class="c">// { "unwrapped": true, "inside": "Wool socks (again)" }</span></pre></div></div>

<h2 id="explorer">API explorer</h2>
<p>Send GET requests to the registry right from this page.</p>
<div class="explorer"><form id="ex"><select disabled><option>GET</option></select><input id="ep" value="/gifts/mine" aria-label="Endpoint path" spellcheck="false"><button>Send</button></form><div class="status" id="st">Ready.</div><pre class="code out" id="out">// Response will appear here</pre></div>

<h2 id="changelog">Changelog</h2>
<table><tr><td><code>v2.4</code></td><td>Added /gifts/mine. Unwrap now checks the <code>user</code> you send. 🎉</td></tr><tr><td><code>v2.3</code></td><td>Gift ids are now plain numbers (easier to remember!).</td></tr><tr><td><code>v1.0</code></td><td>Mrs. Claus registers gift #1.</td></tr></table>
</div></div>
<footer>© North Pole Developer Platform · Status: all systems jolly · <a href="${url("/gifts/mine")}">/gifts/mine</a></footer>
<script>
document.getElementById("ex").addEventListener("submit", async (e) => {
  e.preventDefault();
  const st = document.getElementById("st"), out = document.getElementById("out");
  let p = document.getElementById("ep").value.trim();
  if (!p.startsWith("/")) p = "/" + p;
  st.textContent = "GET ${BASE}" + p + " ...";
  try {
    const t0 = performance.now();
    const r = await fetch(${JSON.stringify(BASE)} + p);
    const body = await r.text();
    st.textContent = r.status + " " + r.statusText + " · " + Math.round(performance.now() - t0) + " ms · " + (r.headers.get("x-request-id") || "");
    out.textContent = body;
  } catch (err) {
    st.textContent = "Network error";
    out.textContent = String(err);
  }
});
</script>`,
  });
}
