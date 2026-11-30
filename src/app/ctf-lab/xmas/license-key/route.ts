import { flagFor } from "@/lib/ctf/xmas/flags";
import { js, xmasPage } from "../../_lib/xmas-page";

// Christmas CTF "Sleigh Navigation License" (Reverse, hardest reverse). The flag is XOR-encrypted with the
// license key, so skipping the checks only gives garbage: players must work out the one key that passes
// every rule. The key is NOEL-1225-SNOW (reverse of LEON; 35 x 35; char codes XOR 31).
const KEY = "NOEL-1225-SNOW";

export function GET() {
  const sealed = [...Buffer.from(flagFor("license-key"))].map((b, i) => b ^ KEY.charCodeAt(i % KEY.length));
  return xmasPage(
    "Sleigh Navigation License",
    `<p class="muted">North Pole · Navigation dept.</p><h1>🧭 SleighNav Pro</h1><p>The sleigh's GPS needs a license key to unlock. Santa lost the sticker with the key on it. The key checker runs in your browser.</p><form id="f" class="card"><label for="key" style="font-weight:700">License key</label><input id="key" placeholder="XXXX-XXXX-XXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"><button type="submit">Activate</button></form><p id="out" class="card" aria-live="polite">Not activated.</p>
<script>
const sealed = ${js(sealed)};

function checkKey(key) {
  if (key.length !== 14) return "Wrong length.";
  if (key[4] !== "-" || key[9] !== "-") return "Wrong format.";
  const [a, b, c] = key.split("-");

  // Part 1: written backwards, it's someone's name.
  if (a.split("").reverse().join("") !== "LEON") return "Part 1 is wrong.";

  // Part 2: four digits, the day Santa works hardest.
  if (!/^[0-9]{4}$/.test(b) || Number(b) !== 35 * 35) return "Part 2 is wrong.";

  // Part 3: elves encrypt everything with 31.
  const codes = c.split("").map((ch) => ch.charCodeAt(0) ^ 31);
  if (codes.join(",") !== "76,81,80,72") return "Part 3 is wrong.";

  return "ok";
}

function unseal(key) {
  return sealed.map((n, i) => String.fromCharCode(n ^ key.charCodeAt(i % key.length))).join("");
}

document.getElementById("f").onsubmit = (e) => {
  e.preventDefault();
  const key = document.getElementById("key").value.trim().toUpperCase();
  const result = checkKey(key);
  const out = document.getElementById("out");
  out.textContent = result === "ok" ? "✅ Activated! Your navigation code: " + unseal(key) : "❌ " + result;
};
</script>`,
  );
}
