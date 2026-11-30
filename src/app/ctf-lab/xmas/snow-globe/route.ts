import { flagFor } from "@/lib/ctf/xmas/flags";
import { js, xmasPage } from "../../_lib/xmas-page";

// Christmas CTF "Snow Globe" (Reverse). The flag appears after 1,000,000 shakes, and you can only shake
// once a second. The counter lives inside a closure, so it isn't a global you can just change. Players
// either pause on a breakpoint in DevTools > Sources and edit `shakes`, or copy the decode step and run it.
const TARGET = 1_000_000;

export function GET() {
  const key = TARGET % 256;
  const snow = [...Buffer.from(flagFor("snow-globe"))].map((b, i) => b ^ ((key + i * 13) & 255));
  return xmasPage(
    "Snow Globe",
    `<p class="muted">North Pole · Gift shop</p><h1>🔮 The Snow Globe</h1><p>Legend says if you shake this snow globe a million times, a secret appears in the snow.</p><div id="globe" style="font-size:6rem;line-height:1.1" aria-hidden="true">🔮</div><button id="shake">Shake it</button><p id="out" class="card" aria-live="polite">Shakes: 0 / 1,000,000</p>
<script>
(() => {
  const target = ${TARGET};
  const snow = ${js(snow)};
  let shakes = 0;
  let lastShake = 0;

  const out = document.getElementById("out");
  const globe = document.getElementById("globe");

  function reveal() {
    const key = target % 256;
    out.textContent = "❄️ " + snow.map((c, i) => String.fromCharCode(c ^ ((key + i * 13) & 255))).join("");
  }

  document.getElementById("shake").onclick = () => {
    const now = Date.now();
    if (now - lastShake < 1000) {
      out.textContent = "Easy! The snow needs a second to settle. (Shakes: " + shakes.toLocaleString() + ")";
      return;
    }
    lastShake = now;
    shakes = shakes + 1;
    globe.animate([{ transform: "rotate(-15deg)" }, { transform: "rotate(15deg)" }, { transform: "rotate(0)" }], 300);
    if (shakes >= target) {
      reveal();
    } else {
      out.textContent = "Shakes: " + shakes.toLocaleString() + " / " + target.toLocaleString();
    }
  };
})();
</script>`,
  );
}
