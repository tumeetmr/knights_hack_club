import { flagFor } from "@/lib/ctf/xmas/flags";
import { js, xmasPage } from "../../_lib/xmas-page";

// Christmas CTF "Elf Login" (Reverse, warm-up). The password check runs in the browser, so the password
// is in the page's script, split into pieces. Read the source, or type PASSWORD in the Console.
export function GET() {
  const flag = flagFor("elf-login");
  const at = [3, Math.floor(flag.length / 2), flag.length - 5];
  const [a, b, c, d] = [flag.slice(0, at[0]), flag.slice(at[0], at[1]), flag.slice(at[1], at[2]), flag.slice(at[2])];
  return xmasPage(
    "Elf Login",
    `<p class="muted">North Pole · Staff only</p><h1>🧝 Elf Login</h1><p>Only elves with the workshop password may enter.</p>
<form id="login" autocomplete="off"><label for="pw" class="muted">Workshop password</label><input id="pw" type="password" required><button type="submit">Log in</button></form>
<p id="out" class="card" aria-live="polite">Waiting for a password…</p>
<script>
// Elf IT: split the password into pieces so nobody can read it. Very secure!
const pieces = { d: ${js(d)}, b: ${js(b)}, a: ${js(a)}, c: ${js(c)} };
const PASSWORD = pieces.a + pieces.b + pieces.c + pieces.d;

document.getElementById("login").onsubmit = (e) => {
  e.preventDefault();
  const out = document.getElementById("out");
  if (document.getElementById("pw").value === PASSWORD) {
    out.innerHTML = '<span class="good">✅ Welcome, elf! The password is your flag.</span>';
  } else {
    out.innerHTML = '<span class="bad">❌ Wrong password. Real elves know it by heart.</span>';
  }
};
</script>`,
  );
}
