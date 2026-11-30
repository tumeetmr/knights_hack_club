import { flagFor } from "@/lib/ctf/xmas/flags";
import { js, xmasPage } from "../../_lib/xmas-page";

// Christmas CTF "Candy Cane Clicker" (Reverse, warm-up). You need 10,000 candy canes and each click gives one.
// The prize is stored shifted by one character, so it isn't readable in the source. Players change
// `canes` from the Console (or call givePrize()) instead of clicking 10,000 times.
export function GET() {
  const prize = [...flagFor("candy-canes")].map((ch) => ch.charCodeAt(0) + 1);
  return xmasPage(
    "Candy Cane Clicker",
    `<p class="muted">North Pole · Sweet shop</p><h1>🍬 Candy Cane Clicker</h1><p>Collect <b>10,000</b> candy canes and the shop elf will give you a golden prize.</p>
<div style="font-size:5rem;line-height:1.1" aria-hidden="true">🍭</div>
<p style="font-size:1.6rem;font-weight:700"><span id="count">0</span> / 10,000</p>
<button id="click">Pick a candy cane</button>
<p id="out" class="card" aria-live="polite">Only 10,000 clicks to go!</p>
<script>
let canes = 0;
const GOAL = 10000;
const prize = ${js(prize)};

function givePrize() {
  document.getElementById("out").textContent = "🏆 Golden prize: " + prize.map((n) => String.fromCharCode(n - 1)).join("");
}

document.getElementById("click").onclick = () => {
  canes = canes + 1;
  document.getElementById("count").textContent = canes.toLocaleString();
  if (canes >= GOAL) givePrize();
  else document.getElementById("out").textContent = "Keep going! " + (GOAL - canes).toLocaleString() + " to go.";
};
</script>`,
  );
}
