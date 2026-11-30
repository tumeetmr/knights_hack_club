import { NextRequest } from "next/server";
import { flagFor } from "@/lib/ctf/xmas/flags";
import { sign, verify } from "@/lib/ctf/xmas/secret";
import { emojiIcon, sitePage } from "../../_lib/xmas-page";

// Christmas CTF "Sleigh Token" (Web). The cookie is a real JWT signed with HS256, so editing the payload
// alone fails. The bug: the server also accepts "alg": "none", which means "no signature needed".
// Players decode it (jwt.io or CyberChef), set alg to none and role to santa, drop the signature.
// Dressed up as a mission-control flight dashboard.
const COOKIE = "sleigh_token";
const PATH = "/ctf-lab/xmas/sleigh-token";
const enc = (v: object) => Buffer.from(JSON.stringify(v)).toString("base64url");

function issue() {
  const head = enc({ alg: "HS256", typ: "JWT" });
  const body = enc({ elf: `jingles_${Math.floor(Math.random() * 900 + 100)}`, role: "elf", iat: Math.floor(Date.now() / 1000) });
  return `${head}.${body}.${sign("sleigh-token", `${head}.${body}`)}`;
}

function read(token: string): { claims?: Record<string, unknown>; error?: string } {
  const [head, body, sig = ""] = token.trim().split(".");
  if (!head || !body) return { error: "That token is missing a part. A JWT is header.payload.signature." };
  let header: { alg?: unknown };
  let claims: Record<string, unknown>;
  try {
    header = JSON.parse(Buffer.from(head, "base64url").toString("utf8"));
    claims = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return { error: "The sleigh can't read that token. One of the parts isn't valid Base64URL JSON." };
  }
  if (!claims || typeof claims !== "object") return { error: "The payload should be a JSON object." };
  const alg = String(header?.alg ?? "").toLowerCase();
  // The deliberate bug: "none" skips the signature check entirely.
  if (alg === "none") return { claims };
  if (alg !== "hs256") return { error: `The sleigh doesn't know the algorithm "${String(header?.alg).slice(0, 20)}".` };
  if (!verify("sleigh-token", `${head}.${body}`, sig)) {
    return { error: "Signature check failed. Someone changed this token, and the signature no longer matches." };
  }
  return { claims };
}

const text = (v: unknown) => (typeof v === "string" ? v.slice(0, 24).replace(/[^\w-]/g, "") : "?");

const css = `
*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:#05070d;color:#cfe3ff;font-family:"SF Mono",ui-monospace,Menlo,Consolas,monospace;font-size:14px;
background-image:linear-gradient(#0d1a2e55 1px,transparent 1px),linear-gradient(90deg,#0d1a2e55 1px,transparent 1px);background-size:32px 32px}
.bar{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 18px;border-bottom:1px solid #1b2a44;background:#070b14ee;flex-wrap:wrap}
.logo{font-weight:800;letter-spacing:3px;color:#fff}
.logo span{color:#ef4444}
.pills{display:flex;gap:8px;flex-wrap:wrap}
.pill{border:1px solid #1b2a44;border-radius:999px;padding:4px 10px;font-size:12px;color:#8aa4c8}
.pill b{color:#4ade80}
.pill.warn b{color:#fbbf24}
.wrap{max-width:1080px;margin:0 auto;padding:18px}
.grid{display:grid;grid-template-columns:repeat(12,1fr);gap:14px}
.p{background:#0a1220e6;border:1px solid #1b2a44;border-radius:12px;padding:14px;position:relative}
.p h3{margin:0 0 10px;font-size:11px;letter-spacing:2px;color:#5f7aa3;font-weight:600;text-transform:uppercase}
.c4{grid-column:span 4}.c8{grid-column:span 8}.c6{grid-column:span 6}.c12{grid-column:span 12}.c3{grid-column:span 3}
@media (max-width:820px){.c3,.c4,.c6,.c8{grid-column:span 12}}
.big{font-size:30px;color:#fff;font-weight:700}
.unit{color:#5f7aa3;font-size:12px;margin-left:4px}
.meter{height:6px;background:#111c30;border-radius:3px;margin-top:10px;overflow:hidden}
.meter i{display:block;height:100%;background:linear-gradient(90deg,#22c55e,#a3e635)}
.radar{aspect-ratio:1;max-width:240px;margin:0 auto;border-radius:50%;border:1px solid #1e3a5f;background:radial-gradient(circle,#0f2a1a 0 1px,transparent 2px) 0 0/24px 24px,radial-gradient(circle,transparent 32%,#1e3a5f 33%,transparent 34%,transparent 65%,#1e3a5f 66%,transparent 67%),#06120c;position:relative;overflow:hidden}
.radar::before{content:"";position:absolute;inset:0;background:conic-gradient(from 0deg,#22c55e55,transparent 25%);animation:spin 4s linear infinite;border-radius:50%}
.radar::after{content:"🦌";position:absolute;left:62%;top:30%;font-size:16px}
@keyframes spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.radar::before{animation:none}}
table{width:100%;border-collapse:collapse;font-size:13px}
td{padding:6px 0;border-bottom:1px dashed #1b2a44}
td:last-child{text-align:right;color:#fff}
.ok,td.ok{color:#4ade80}.warn,td.warn{color:#fbbf24}.bad,td.bad{color:#f87171}
.launch{display:grid;place-items:center;text-align:center;gap:10px;padding:10px 0}
.btn{width:150px;height:150px;border-radius:50%;border:8px solid #3f1212;background:radial-gradient(circle at 40% 35%,#f87171,#b91c1c 60%,#7f1d1d);color:#fff;font:800 18px/1.1 inherit;letter-spacing:2px;box-shadow:0 10px 0 #450a0a,0 0 40px #ef444433;cursor:not-allowed;opacity:.45;filter:grayscale(.5)}
.btn.live{opacity:1;filter:none;cursor:pointer;animation:pulse 1.6s infinite}
@keyframes pulse{50%{box-shadow:0 10px 0 #450a0a,0 0 70px #ef4444aa}}
.cage{font-size:12px;color:#8aa4c8;border:1px dashed #7f1d1d;padding:6px 10px;border-radius:8px}
.session{display:grid;gap:6px;font-size:13px}
.session code{color:#fbbf24;word-break:break-all;font-size:11px;background:#0d1626;padding:6px;border-radius:6px;display:block}
.alert{border:1px solid #7f1d1d;background:#1c0a0a;color:#fecaca;border-radius:10px;padding:12px 14px;margin-bottom:14px}
.flag{border:1px dashed #4ade80;background:#05150b;color:#86efac;border-radius:10px;padding:14px;font-size:16px;word-break:break-all;margin:10px 0}
button.copy,a.go{font:inherit;font-weight:700;background:#22c55e;color:#04110a;border:0;border-radius:8px;padding:10px 16px;cursor:pointer;text-decoration:none;display:inline-block;min-height:40px}
.console{font-size:12px;color:#7d93b5;line-height:1.7;max-height:140px;overflow:auto}
.console b{color:#fbbf24}
footer{text-align:center;color:#334866;font-size:11px;padding:20px}
`;

const bar = (who: string, role: string) => `<div class="bar"><div class="logo">SLEIGH<span>OS</span> · FLIGHT CONTROL</div><div class="pills"><span class="pill">HANGAR <b>N-01</b></span><span class="pill warn">WX <b>SNOW</b></span><span class="pill">OPERATOR <b>${who}</b></span><span class="pill">ROLE <b>${role}</b></span></div></div>`;

const shell = (title: string, body: string) =>
  sitePage({ title: `${title} · SleighOS`, head: emojiIcon("🛷"), css, body: `${body}<footer>SleighOS 12.24 · Flight Control Console · Auth: JWT session token (cookie: ${COOKIE})</footer>` });

const telemetry = `
<div class="p c3"><h3>Reindeer readiness</h3><div class="big">9<span class="unit">/ 9</span></div><div class="meter"><i style="width:100%"></i></div></div>
<div class="p c3"><h3>Cargo load</h3><div class="big">97.4<span class="unit">%</span></div><div class="meter"><i style="width:97%"></i></div></div>
<div class="p c3"><h3>Cookie fuel</h3><div class="big">8,412<span class="unit">kg</span></div><div class="meter"><i style="width:84%"></i></div></div>
<div class="p c3"><h3>Nose lumens</h3><div class="big">1.21<span class="unit">GW</span></div><div class="meter"><i style="width:72%"></i></div></div>`;

const checklist = `<table><tr><td>Runner de-icing</td><td class="ok">✔ DONE</td></tr><tr><td>Bell harness test</td><td class="ok">✔ DONE</td></tr><tr><td>Chimney map sync</td><td class="ok">✔ 2.1bn</td></tr><tr><td>Weather window</td><td class="warn">⚠ FOG</td></tr><tr><td>Pilot authorisation</td><td class="bad">✖ PENDING</td></tr></table>`;

function controls(who: string, role: string, extra = "") {
  return shell(
    "Flight Control",
    `${bar(who, role)}<div class="wrap">${extra}<div class="grid">${telemetry}
<div class="p c4"><h3>Pre-flight checklist</h3>${checklist}</div>
<div class="p c4"><h3>Airspace radar</h3><div class="radar"></div></div>
<div class="p c4"><h3>Launch</h3><div class="launch"><button class="btn" disabled>LAUNCH</button><span class="cage">🔒 Safety cage: role <b>santa</b> required</span></div></div>
<div class="p c6"><h3>Your session</h3><div class="session"><div>Operator: <b>${who}</b></div><div>Role: <b>${role}</b></div><div>Token type: JWT (header.payload.signature)</div><div style="color:#5f7aa3">The middle part of a JWT is only encoded, not encrypted.</div></div></div>
<div class="p c6"><h3>System log</h3><div class="console">[auth] token accepted for ${who} (role=${role})<br>[auth] supported algorithms: HS256, none<br>[launch] <b>DENIED</b> role=${role}, needs santa<br>[nav] fog advisory issued for sector 7<br>[sys] all reindeer reporting nominal</div></div>
</div></div>`,
  );
}

export function GET(req: NextRequest) {
  const token = req.cookies.get(COOKIE)?.value;

  if (!token) {
    const res = shell(
      "Sign in",
      `${bar("—", "—")}<div class="wrap"><div class="grid"><div class="p c12" style="text-align:center;padding:40px 16px"><h3>Hangar access</h3><div class="big" style="margin-bottom:8px">🛷 Session token issued</div><p style="color:#8aa4c8">A hangar token has been saved in your browser as a cookie.</p><a class="go" href="">Open flight controls →</a></div></div></div>`,
    );
    res.cookies.set(COOKIE, issue(), { path: PATH, sameSite: "lax" });
    return res;
  }

  let raw = token;
  try {
    raw = decodeURIComponent(token);
  } catch {}
  const { claims, error } = read(raw);
  if (error) {
    return shell(
      "Auth error",
      `${bar("UNKNOWN", "—")}<div class="wrap"><div class="alert">🚫 <b>AUTH ERROR:</b> ${error}</div><div class="grid"><div class="p c12"><h3>Recovery</h3><p>Delete the <code>${COOKIE}</code> cookie (DevTools › Application › Cookies) and reload to get a fresh token.</p></div></div></div>`,
    );
  }
  if (claims!.role === "santa") {
    const flag = flagFor("sleigh-token");
    return shell(
      "Launch",
      `${bar("SANTA", "santa")}<div class="wrap"><div class="grid"><div class="p c12" style="text-align:center;padding:30px 16px"><h3>Launch sequence</h3><div class="launch"><button class="btn live" onclick="this.textContent='🦌✨'">LAUNCH</button></div><div class="big">Ho ho ho! Welcome back, Santa.</div><p style="color:#8aa4c8">Pilot authorisation accepted. The sleigh is warming up.</p><div class="flag">${flag}</div><button class="copy" onclick="navigator.clipboard.writeText('${flag}').then(()=>this.textContent='Copied ✓')">Copy launch code</button></div>${telemetry}</div></div>`,
    );
  }
  return controls(text(claims!.elf), text(claims!.role));
}
