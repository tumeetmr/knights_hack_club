import { flagFor } from "@/lib/ctf/xmas/flags";
import { emojiIcon, sitePage } from "../../_lib/xmas-page";

// Christmas CTF "Sold Out!" (Web, warm-up). The buy button is greyed out with the `disabled` attribute,
// but the server never checks stock. Remove `disabled` in Inspect (or POST to the page) to buy it.
const css = `
:root{--ink:#0f172a;--muted:#64748b;--line:#e2e8f0;--gold:#ca8a04;--red:#dc2626}
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:#f8fafc;color:var(--ink);line-height:1.5}
button:focus,a:focus{outline:3px solid #fbbf24;outline-offset:2px}
header{background:#fff;border-bottom:1px solid var(--line)}
header .in{max-width:1000px;margin:0 auto;padding:14px 16px;display:flex;justify-content:space-between;align-items:center}
.logo{font-weight:800;font-size:20px;color:var(--red);text-decoration:none}
.cart{color:var(--muted);font-size:15px}
main{max-width:1000px;margin:0 auto;padding:28px 16px 48px;display:grid;grid-template-columns:1fr 1fr;gap:36px}
@media (max-width:760px){main{grid-template-columns:1fr}}
.photo{background:radial-gradient(circle at 50% 40%,#fef3c7,#fde68a);border-radius:24px;aspect-ratio:1;display:grid;place-items:center;font-size:150px}
.crumbs{color:var(--muted);font-size:14px;margin:0 0 6px}
h1{font-size:32px;margin:0 0 8px;line-height:1.15}
.stars{color:var(--gold);font-size:15px}
.price{font-size:30px;font-weight:800;margin:14px 0 4px}
.stock{display:inline-block;background:#fee2e2;color:#991b1b;font-weight:700;font-size:14px;padding:4px 12px;border-radius:999px}
button{font:inherit;font-weight:800;font-size:18px;width:100%;max-width:360px;min-height:52px;border:0;border-radius:14px;margin-top:18px;background:var(--red);color:#fff;cursor:pointer}
button:disabled{background:#cbd5e1;color:#64748b;cursor:not-allowed}
ul{color:var(--muted);padding-left:20px}
.box{background:#fff;border:1px solid var(--line);border-radius:20px;padding:24px;max-width:640px;margin:40px auto;text-align:center}
.flag{background:#fefce8;border:2px dashed var(--gold);border-radius:12px;padding:14px;font-family:ui-monospace,Menlo,monospace;font-size:17px;word-break:break-all;margin:14px 0}
`;

const shell = (title: string, inner: string) =>
  sitePage({
    title: `${title} - Sleighbay`,
    head: emojiIcon("🔔"),
    css,
    body: `<header><div class="in"><a class="logo" href="?">🛷 Sleighbay</a><span class="cart">🛒 Cart (0)</span></div></header>${inner}`,
  });

export function GET() {
  return shell(
    "Golden Sleigh Bell",
    `<main><div class="photo" aria-hidden="true">🔔</div><div>
<p class="crumbs">Home › Sleigh parts › Bells</p>
<h1>Golden Sleigh Bell (Limited Edition)</h1>
<p class="stars">★★★★★ <span style="color:var(--muted)">(2,412 reviews)</span></p>
<p class="price">$25.00</p>
<span class="stock">Sold out</span>
<p>The exact bell from Santa's own sleigh. Only one was ever made, and somebody got to it first.</p>
<ul><li>Solid North Pole gold</li><li>Rings in the key of joy</li><li>Comes with a free elf polishing cloth</li></ul>
<form method="post"><button type="submit" disabled>Sold out</button></form>
<p style="color:var(--muted);font-size:14px">Our stock system is checked twice a day. The button is updated automatically.</p>
</div></main>`,
  );
}

export function POST() {
  const flag = flagFor("sold-out");
  return shell(
    "Order confirmed",
    `<div class="box"><div style="font-size:64px" aria-hidden="true">🎉</div><h1>Order confirmed!</h1>
<p>One Golden Sleigh Bell is on its way. It turns out the shop never checked if it was in stock. It only greyed out the button.</p>
<div class="flag">${flag}</div>
<p style="color:var(--muted);font-size:14px">Lesson: the browser can switch any button back on. The server must check the rules itself.</p></div>`,
  );
}
