import { flagFor } from "@/lib/ctf/xmas/flags";
import { js, xmasPage } from "../../_lib/xmas-page";

// Christmas CTF "Elf Password Checker" (Reverse). The password is checked in the browser: it's reversed,
// every letter is moved up by one, and the result compared with LOCK. Undo both steps to get the password,
// which is the flag.
const scramble = (s: string) => [...s].reverse().map((c) => String.fromCharCode(c.charCodeAt(0) + 1)).join("");

export function GET() {
  return xmasPage(
    "Elf Password Checker",
    `<p class="muted">North Pole · Toy vault</p><h1>🧝 Elf Password Checker</h1><p>The toy vault asks for the elves' secret password. Luckily, elves aren't great at security.</p><form id="f" class="card"><label for="pw" style="font-weight:700">Password</label><input id="pw" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="submit">Open the vault</button></form><p id="out" class="card" aria-live="polite">The vault is locked.</p>
<script>
// Elf note: we don't store the password, only the scrambled version. Totally safe. Right?
const LOCK = ${js(scramble(flagFor("elf-password")))};

function scramble(text) {
  return text
    .split("")
    .reverse()
    .map((ch) => String.fromCharCode(ch.charCodeAt(0) + 1))
    .join("");
}

document.getElementById("f").onsubmit = (e) => {
  e.preventDefault();
  const guess = document.getElementById("pw").value.trim();
  const out = document.getElementById("out");
  out.textContent = scramble(guess) === LOCK
    ? "🔓 Vault open! The password is also your flag."
    : "🔒 Wrong password. The vault stays shut.";
};
</script>`,
  );
}
