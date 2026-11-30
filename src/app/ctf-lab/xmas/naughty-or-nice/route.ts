import { NextRequest } from "next/server";
import { flagFor } from "@/lib/ctf/xmas/flags";
import { clean, emojiIcon, sitePage } from "../../_lib/xmas-page";

// Christmas CTF "Naughty or Nice?" (Web, easy). The form sends a hidden field saying which list you're
// on, Base64-encoded. The server believes it. Players inspect the form, encode "nice" and send that instead.
// Dressed up as a government-style records lookup ("NiceCheck") so it feels like a real public portal.
const b64 = (s: string) => Buffer.from(s).toString("base64");

const css = `
:root{--ink:#0b0c0c;--muted:#505a5f;--line:#b1b4b6;--bg:#f3f2f1;--brand:#00703c;--brand-dark:#005a30;--red:#d4351c;--link:#1d70b8;--focus:#ffdd00}
*{box-sizing:border-box}
body{margin:0;font-family:"Helvetica Neue",Arial,sans-serif;color:var(--ink);background:#fff;line-height:1.5;font-size:17px}
a{color:var(--link)}
a:focus,button:focus,input:focus{outline:3px solid var(--focus);outline-offset:0}
.banner{background:#0b0c0c;color:#fff;font-size:14px;padding:6px 16px}
.banner b{color:var(--focus)}
header{background:var(--brand);color:#fff;border-bottom:8px solid var(--brand-dark)}
.wrap{max-width:960px;margin:0 auto;padding:0 16px}
header .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:14px;padding-bottom:14px;flex-wrap:wrap}
.logo{display:flex;align-items:center;gap:10px;font-weight:700;font-size:22px;color:#fff;text-decoration:none}
.logo small{display:block;font-weight:400;font-size:13px;opacity:.85}
header nav a{color:#fff;margin-left:16px;font-size:15px;text-decoration:none;font-weight:700}
header nav a:hover{text-decoration:underline}
.phase{border-bottom:1px solid var(--line);padding:10px 0;font-size:15px}
.tag{display:inline-block;background:#1d70b8;color:#fff;font-weight:700;font-size:13px;padding:2px 8px;margin-right:8px;letter-spacing:.5px}
.crumbs{font-size:14px;color:var(--muted);margin:18px 0 0}
.crumbs a{color:var(--ink)}
main{padding:20px 0 48px}
h1{font-size:36px;line-height:1.15;margin:12px 0 18px}
.lead{font-size:20px;margin:0 0 24px;max-width:640px}
.grid{display:grid;grid-template-columns:2fr 1fr;gap:40px}
@media (max-width:760px){.grid{grid-template-columns:1fr;gap:24px}h1{font-size:28px}}
form.lookup{border-left:6px solid var(--line);padding:4px 0 4px 20px;margin:8px 0 28px}
label{display:block;font-weight:700;font-size:19px;margin-bottom:4px}
.hint{color:var(--muted);margin:0 0 10px;font-size:16px}
input[type=text]{font:inherit;font-size:19px;border:2px solid var(--ink);padding:8px 10px;width:100%;max-width:420px;min-height:44px}
button{font:inherit;font-weight:700;font-size:19px;background:var(--brand);color:#fff;border:0;box-shadow:0 2px 0 #002d18;padding:10px 18px;margin-top:16px;cursor:pointer;min-height:44px}
button:hover{background:var(--brand-dark)}
button.secondary{background:#f3f2f1;color:var(--ink);box-shadow:0 2px 0 #929191;font-size:16px;margin-top:10px}
aside h2{font-size:19px;border-top:2px solid var(--brand);padding-top:12px;margin:0 0 8px}
aside ul{padding-left:18px;margin:0 0 20px;font-size:16px}
aside li{margin-bottom:6px}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:8px 0 28px}
.stat{background:var(--bg);padding:14px}
.stat b{display:block;font-size:26px}
.stat span{font-size:14px;color:var(--muted)}
details{border-bottom:1px solid var(--line);padding:12px 0}
summary{cursor:pointer;color:var(--link);font-weight:700}
.panel{padding:28px;text-align:center;color:#fff;margin:0 0 28px}
.panel h2{font-size:34px;margin:0 0 6px}
.panel p{margin:0;font-size:19px}
.panel.coal{background:#0b0c0c}
.panel.nice{background:var(--brand)}
.panel.amber{background:#f47738}
table{border-collapse:collapse;width:100%;margin:0 0 24px;font-size:16px}
th,td{text-align:left;padding:10px 8px;border-bottom:1px solid var(--line);vertical-align:top}
th{width:40%}
.inset{border-left:10px solid var(--line);padding:14px 18px;margin:0 0 24px;background:#fff}
.flag{background:var(--bg);border:2px dashed var(--brand);padding:16px;font-family:ui-monospace,Menlo,monospace;font-size:18px;word-break:break-all;margin:0 0 8px}
footer{border-top:1px solid var(--line);background:var(--bg);padding:28px 0;font-size:14px;color:var(--muted)}
footer a{color:var(--ink);margin-right:16px}
.crest{font-size:30px}
`;

const shell = (title: string, inner: string) =>
  sitePage({
    title: `${title} - NiceCheck - North Pole.gov`,
    head: emojiIcon("🎅"),
    css,
    body: `<div class="banner">An official website of the <b>North Pole Administration</b></div>
<header><div class="wrap"><a class="logo" href="?"><span class="crest">🎅</span><span>NorthPole.gov<small>Department of Lists &amp; Behaviour</small></span></a><nav><a href="?">NiceCheck</a><a href="?#faq">Help</a><a href="?#appeal">Appeals</a></nav></div></header>
<div class="wrap"><div class="phase"><span class="tag">BETA</span>This is a new service. Your <a href="?#faq">feedback</a> will help the elves improve it.</div>
<p class="crumbs"><a href="?">Home</a> › Lists &amp; behaviour › NiceCheck</p>
<main>${inner}</main></div>
<footer><div class="wrap"><p><a href="?#faq">Help</a><a href="?#faq">Cookies</a><a href="?#faq">Accessibility</a><a href="?#faq">Privacy (we see you when you're sleeping)</a></p><p>© Crown copyright of the North Pole · Built by Elf Digital Service · Records checked twice daily</p></div></footer>`,
  });

const form = (name: string, again = false) =>
  `<form class="lookup" method="get" autocomplete="off">
<label for="name">${again ? "Check another name" : "What is your full name?"}</label>
<p class="hint">Enter the name you used in your letter to Santa. For example, Jamie Holly.</p>
<input type="text" id="name" name="name" maxlength="30" value="${clean(name, 30)}" required>
<input type="hidden" name="list" value="${b64("naughty")}">
<br><button type="submit">${again ? "Check again" : "Continue"}</button>
</form>`;

const sidebar = `<aside>
<h2>Related services</h2>
<ul><li><a href="?#appeal">Appeal a coal decision</a></li><li><a href="?#faq">Update your chimney address</a></li><li><a href="?#faq">Report a missing stocking</a></li><li><a href="?#faq">Register a pet for presents</a></li></ul>
<h2>Service status</h2>
<ul><li>🟢 List database: operational</li><li>🟢 Checking twice: operational</li><li>🟡 Reindeer API: degraded (fog)</li></ul>
</aside>`;

const faq = `<h2 id="faq" style="font-size:24px;margin-top:8px">Frequently asked questions</h2>
<details><summary>How does NiceCheck decide which list I'm on?</summary><p>Our elves look at the list information sent with your request. Your name is only used to personalise the result page.</p></details>
<details><summary>Why is my result different from last year?</summary><p>Lists are recalculated every December 1st. Behaviour after that date may still be counted.</p></details>
<details><summary>Is my data secure?</summary><p>All list data is encoded before it leaves your browser, so nobody could possibly read or change it.</p></details>
<details id="appeal"><summary>How do I appeal?</summary><p>Appeals must be posted by reindeer before December 24th. Expect a reply in 6 to 8 business centuries.</p></details>`;

export function GET(req: NextRequest) {
  const name = (req.nextUrl.searchParams.get("name") ?? "").trim().slice(0, 30);
  const list = req.nextUrl.searchParams.get("list");
  const who = clean(name, 30);
  const ref = `NP-${(name.length * 7919 + 1225).toString().padStart(6, "0")}`;

  if (!name || list === null) {
    return shell(
      "Check your list status",
      `<div class="grid"><div>
<h1>Check if you're on the naughty or nice list</h1>
<p class="lead">Use this service to find out which of Santa's lists you are on for Christmas 2026.</p>
<div class="stats"><div class="stat"><b>2.1bn</b><span>children checked</span></div><div class="stat"><b>×2</b><span>checks per record</span></div><div class="stat"><b>24 Dec</b><span>lists finalised</span></div></div>
${form(name)}
${faq}
</div>${sidebar}</div>`,
    );
  }

  let decoded = "";
  try {
    decoded = Buffer.from(list, "base64").toString("utf8").trim().toLowerCase();
  } catch {}

  if (decoded === "nice") {
    const flag = flagFor("naughty-or-nice");
    return shell(
      "You're on the nice list",
      `<div class="panel nice"><h2>🎁 Nice list confirmed</h2><p>Reference number <b>${ref}</b></p></div>
<p class="lead">Congratulations, ${who}. Santa's records show you have been <b>nice</b> this year.</p>
<table><tr><th>Name</th><td>${who}</td></tr><tr><th>List</th><td>Nice ✅</td></tr><tr><th>Checked</th><td>Twice (by your browser)</td></tr><tr><th>Delivery</th><td>Presents, 24 December</td></tr></table>
<div class="inset"><b>Your present voucher</b><div class="flag">${flag}</div><button class="secondary" onclick="navigator.clipboard.writeText('${flag}').then(()=>this.textContent='Copied ✓')">Copy voucher code</button></div>
<p style="color:var(--muted)">Elf note: we didn't actually look you up. We just believed the form.</p>`,
    );
  }
  if (decoded === "naughty") {
    return shell(
      "You're on the naughty list",
      `<div class="panel coal"><h2>🪨 Naughty list</h2><p>Reference number <b>${ref}</b></p></div>
<p class="lead">${who}, our records show you are on the <b>naughty</b> list for Christmas 2026.</p>
<table><tr><th>Name</th><td>${who}</td></tr><tr><th>List</th><td>Naughty</td></tr><tr><th>Outcome</th><td>1 × lump of coal (standard size)</td></tr><tr><th>Decision based on</th><td>List information sent by your browser</td></tr></table>
<div class="inset"><b>What happens next</b><p style="margin:6px 0 0">The elves never searched for your name. Your result came straight from the list information your browser sent with the form. If you believe this is wrong, you may <a href="#appeal">appeal</a>, or check what the form is actually sending.</p></div>
${form(name, true)}${faq}`,
    );
  }
  return shell(
    "We couldn't process your request",
    `<div class="panel amber"><h2>⚠️ Unknown list</h2><p>Error code LST-404</p></div>
<p class="lead">The list information we received decoded to <code>${clean(decoded || "(nothing readable)", 40)}</code>.</p>
<p>NiceCheck only recognises two lists. Please go back and try again.</p>${form(name, true)}`,
  );
}
