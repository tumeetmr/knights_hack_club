import { NextRequest } from "next/server";
import { flagFor } from "@/lib/ctf/xmas/flags";
import { emojiIcon, sitePage } from "../../_lib/xmas-page";

// Christmas CTF "The Elf Door" (Web). An HTML comment says the door reads an X-Elf-Badge request header
// whose value is the lead reindeer's name. The address bar can't send headers, so players use fetch() in
// the Console (or any HTTP client) to send it. Dressed up as a corporate badge-access kiosk.
const css = `
*{box-sizing:border-box}
body{margin:0;min-height:100vh;font-family:Inter,"Segoe UI",system-ui,sans-serif;background:#0d1117;color:#e6edf3;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 20px;border-bottom:1px solid #21262d;background:#010409;flex-wrap:wrap}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;letter-spacing:.3px}
.brand i{font-style:normal;display:grid;place-items:center;width:34px;height:34px;border-radius:8px;background:linear-gradient(135deg,#16a34a,#065f46)}
.brand small{display:block;font-weight:500;color:#7d8590;font-size:12px;letter-spacing:0}
.meta{font:12px ui-monospace,Menlo,monospace;color:#7d8590;text-align:right}
.meta b{color:#3fb950}
.stage{flex:1;display:grid;place-items:center;padding:28px 16px}
.kiosk{width:100%;max-width:520px;background:linear-gradient(#161b22,#0d1117);border:1px solid #30363d;border-radius:22px;padding:22px;box-shadow:0 30px 80px #0008,inset 0 1px 0 #ffffff10}
.door{position:relative;height:200px;border-radius:14px 14px 4px 4px;background:repeating-linear-gradient(90deg,#14532d 0 38px,#166534 38px 40px);border:6px solid #3f2a14;margin-bottom:18px;overflow:hidden}
.door::before{content:"";position:absolute;right:26px;top:50%;width:14px;height:14px;border-radius:50%;background:#fbbf24;box-shadow:0 0 12px #fbbf24aa}
.door::after{content:"🎄";position:absolute;left:50%;top:22px;transform:translateX(-50%);font-size:40px}
.door.open{background:radial-gradient(circle at 50% 70%,#fde68a,#f59e0b 40%,#7c2d12)}
.door.open::after{content:"✨🧸🚂✨";font-size:30px;top:80px}
.door.open::before{display:none}
.reader{display:grid;grid-template-columns:72px 1fr;gap:14px;align-items:center;background:#010409;border:1px solid #30363d;border-radius:14px;padding:14px}
.slot{height:72px;border-radius:12px;background:#161b22;border:2px solid #30363d;display:grid;place-items:center;font-size:30px;position:relative}
.led{position:absolute;top:6px;right:6px;width:9px;height:9px;border-radius:50%;background:#f85149;box-shadow:0 0 8px #f85149;animation:blink 1.4s infinite}
.ok .led{background:#3fb950;box-shadow:0 0 8px #3fb950;animation:none}
@keyframes blink{50%{opacity:.25}}
@media (prefers-reduced-motion:reduce){.led{animation:none}}
.lcd{font:14px/1.55 ui-monospace,Menlo,monospace;color:#7ee787;background:#0a1f0f;border:1px solid #1f6f3a;border-radius:8px;padding:10px 12px;min-height:72px;text-shadow:0 0 6px #3fb95066}
.lcd .err{color:#ff7b72;text-shadow:0 0 6px #f8514966}
.row{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap}
.chip{font-size:12px;color:#7d8590;border:1px solid #30363d;border-radius:999px;padding:4px 10px}
.log{margin-top:16px;font:12px/1.6 ui-monospace,Menlo,monospace;color:#7d8590;background:#010409;border:1px solid #21262d;border-radius:10px;padding:10px 12px;max-height:150px;overflow:auto}
.log b{color:#d29922}
h1{margin:0 0 4px;font-size:22px}
p.sub{margin:0 0 16px;color:#7d8590;font-size:14px}
.flag{font:16px ui-monospace,Menlo,monospace;background:#0a1f0f;border:1px dashed #3fb950;color:#7ee787;padding:12px;border-radius:10px;word-break:break-all;margin:12px 0 8px}
button{font:inherit;font-weight:700;border:0;border-radius:10px;background:#238636;color:#fff;padding:12px 18px;min-height:44px;cursor:pointer}
button:hover{background:#2ea043}
footer{padding:14px 20px;border-top:1px solid #21262d;color:#484f58;font-size:12px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
`;

const header = (status: string) => `<div class="top"><div class="brand"><i>🎁</i><span>CLAUS INDUSTRIES<small>Workshop Physical Security · ElfGate™</small></span></div><div class="meta">TERMINAL WS-DOOR-01<br>${status}</div></div>`;
const footer = `<footer><span>ElfGate™ Access Control v3.2.1 · Firmware 2019-12-24</span><span>Unauthorised entry is a violation of North Pole Code §25.12</span></footer>`;

const now = () => new Date().toISOString().slice(11, 19);

export function GET(req: NextRequest) {
  const badge = req.headers.get("x-elf-badge")?.trim().toLowerCase();

  if (badge === "rudolph") {
    const flag = flagFor("elf-door");
    return sitePage({
      title: "ElfGate · Access granted",
      head: emojiIcon("🚪"),
      css,
      body: `${header("LINK <b>ONLINE</b>")}<div class="stage"><div class="kiosk">
<div class="door open"></div>
<h1>Access granted</h1><p class="sub">Welcome to Santa's Workshop, elf. Please wipe your boots.</p>
<div class="reader ok"><div class="slot">🪪<span class="led"></span></div><div class="lcd">BADGE ........ RUDOLPH<br>CLEARANCE .... WORKSHOP-ALL<br>DOOR ......... UNLOCKED ✔</div></div>
<div class="flag">${flag}</div>
<button onclick="navigator.clipboard.writeText('${flag}').then(()=>this.textContent='Copied ✓')">Copy access code</button>
</div></div>${footer}`,
    });
  }

  const shown = badge ? badge.slice(0, 20).replace(/[^\w-]/g, "") : "";
  const lcd = badge
    ? `<span class="err">BADGE ........ ${shown || "?"}<br>LOOKUP ....... NOT A SLEIGH LEADER<br>DOOR ......... LOCKED ✖</span>`
    : `SCANNING FOR BADGE...<br><span class="err">NO ELF BADGE DETECTED</span><br>HUMANS MAY NOT ENTER`;

  return sitePage(
    {
      title: "ElfGate · Workshop Entrance",
      head: emojiIcon("🚪"),
      css,
      body: `<!-- TODO (elf IT): the door scanner reads the "X-Elf-Badge" request header.
     Badge value = name of the reindeer who leads the sleigh (the one with the shiny nose), all lowercase.
     Delete this note before Christmas Eve!! -->
${header("LINK <b>ONLINE</b> · ARMED")}<div class="stage"><div class="kiosk">
<div class="door"></div>
<h1>Workshop Entrance</h1><p class="sub">Authorised elves only. Your badge is read automatically when you approach.</p>
<div class="reader"><div class="slot">🪪<span class="led"></span></div><div class="lcd">${lcd}</div></div>
<div class="row"><span class="chip">🔒 Locked</span><span class="chip">🌡️ -12°C outside</span><span class="chip">🧝 214 elves inside</span></div>
<div class="log">[${now()}] <b>WARN</b> scan from unknown visitor: ${badge ? `badge "${shown || "?"}" rejected` : "no badge sent with request"}<br>[23:58:12] INFO  badge accepted: pepper (packing)<br>[23:57:40] INFO  badge accepted: jingle (toy QA)<br>[23:41:03] INFO  firmware: badge source = request headers<br>[23:00:00] INFO  night shift started</div>
</div></div>${footer}`,
    },
    { headers: { vary: "x-elf-badge" } },
  );
}
