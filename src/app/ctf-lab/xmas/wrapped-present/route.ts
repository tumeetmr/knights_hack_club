import { flagFor } from "@/lib/ctf/xmas/flags";
import { js, xmasPage } from "../../_lib/xmas-page";

// Christmas CTF "No Peeking!" (Reverse, easy). The present only opens next Christmas, checked by the
// browser's own clock. The flag is in the script, Base64 of the reversed text. Read the code, or decode it
// in the Console, or just call the function that shows it.
export function GET() {
  const ribbon = Buffer.from([...flagFor("wrapped-present")].reverse().join("")).toString("base64");
  return xmasPage(
    "No Peeking!",
    `<p class="muted">North Pole · Under the tree</p><h1>🎁 No Peeking!</h1><p>There's a present with your name on it. The tag says <b>"Do not open until Christmas 2027."</b></p><div style="font-size:6rem;line-height:1.1" aria-hidden="true">🎁</div><button id="open">Unwrap it</button><p id="out" class="card" aria-live="polite">The present is wrapped very tightly.</p>
<script>
const ribbon = ${js(ribbon)};
function isTimeToOpen() {
  return new Date() >= new Date("2027-12-25T00:00:00");
}
function unwrap() {
  const out = document.getElementById("out");
  if (!isTimeToOpen()) {
    out.textContent = "🔒 No peeking! Santa's elves are watching. Come back on December 25, 2027.";
    return;
  }
  out.textContent = "🎉 You got: " + atob(ribbon).split("").reverse().join("");
}
document.getElementById("open").onclick = unwrap;
</script>`,
  );
}
