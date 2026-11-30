import { flagFor } from "@/lib/ctf/xmas/flags";
import { emojiIcon, sitePage } from "../../_lib/xmas-page";

// Christmas CTF "Behind the Tinsel" (Web, warm-up). A toy shop's homepage. The web-developer elf left a
// note for a teammate in an HTML comment, and comments are sent to every visitor. View Source shows it.
const css = `
:root{--red:#b91c1c;--green:#166534;--cream:#fffbeb;--ink:#1c1917;--muted:#57534e}
*{box-sizing:border-box}
body{margin:0;font-family:Georgia,"Times New Roman",serif;background:var(--cream);color:var(--ink);line-height:1.6}
a{color:var(--red)}
a:focus,button:focus{outline:3px solid #f59e0b;outline-offset:2px}
.top{background:var(--green);color:#fef3c7;text-align:center;font:600 14px system-ui,sans-serif;padding:8px 16px}
header{max-width:960px;margin:0 auto;padding:20px 16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.logo{font-size:28px;font-weight:700;color:var(--red);text-decoration:none}
.logo span{color:var(--green)}
nav a{font:600 15px system-ui,sans-serif;color:var(--ink);text-decoration:none;margin-left:18px}
.hero{max-width:960px;margin:0 auto;padding:32px 16px;display:grid;grid-template-columns:1.2fr 1fr;gap:32px;align-items:center}
@media (max-width:720px){.hero{grid-template-columns:1fr}.big{font-size:90px!important}}
h1{font-size:44px;line-height:1.1;margin:0 0 12px}
.lead{font-size:19px;color:var(--muted);margin:0 0 20px}
.btn{display:inline-block;background:var(--red);color:#fff;font:700 16px system-ui,sans-serif;padding:14px 26px;border-radius:999px;text-decoration:none;min-height:48px}
.big{font-size:140px;text-align:center;line-height:1}
.grid{max-width:960px;margin:0 auto;padding:16px 16px 48px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}
.toy{background:#fff;border:2px solid #fde68a;border-radius:16px;padding:18px;text-align:center}
.toy .e{font-size:48px}
.toy h3{margin:6px 0 2px;font-size:19px}
.toy p{margin:0;color:var(--muted);font:15px system-ui,sans-serif}
footer{border-top:2px dashed #fcd34d;text-align:center;padding:20px 16px;color:var(--muted);font:14px system-ui,sans-serif}
`;

export function GET() {
  return sitePage({
    title: "Tinsel & Co. - Handmade Toys from the North Pole",
    head: emojiIcon("🧸"),
    css,
    body: `<div class="top">🎄 Free sleigh delivery on all orders before 24 December</div>
<header><a class="logo" href="?">Tinsel <span>&amp;</span> Co.</a><nav><a href="?">Toys</a><a href="?">Gift wrap</a><a href="?">About the elves</a></nav></header>
<!-- ================================================================
     Hi Jingle! Site is finished, launching tonight.
     I left the admin code here so you can find it:  ${flagFor("tinsel-source")}
     PLEASE delete this comment before we go live!!   - Tinsel (web elf)
     ================================================================ -->
<section class="hero"><div><h1>Toys made by hand, wrapped with love.</h1><p class="lead">Every toy at Tinsel &amp; Co. is built in Santa's own workshop by elves with 300 years of experience.</p><a class="btn" href="?">Shop the collection</a></div><div class="big" aria-hidden="true">🧸</div></section>
<section class="grid">
<div class="toy"><div class="e">🚂</div><h3>Wooden train</h3><p>Painted by Pepper</p></div>
<div class="toy"><div class="e">🪀</div><h3>Yo-yo deluxe</h3><p>Tested 10,000 times</p></div>
<div class="toy"><div class="e">🪁</div><h3>Snow kite</h3><p>Flies in a blizzard</p></div>
<div class="toy"><div class="e">🧩</div><h3>Reindeer puzzle</h3><p>500 pieces</p></div>
</section>
<footer>© 2026 Tinsel &amp; Co. · Workshop 7, North Pole · Made with 🎄 by our web elf</footer>`,
  });
}
