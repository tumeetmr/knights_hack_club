import { flagFor } from "@/lib/ctf/xmas/flags";
import { randInt, rng } from "@/lib/ctf/xmas/secret";
import { js, xmasPage } from "../../_lib/xmas-page";

// Christmas CTF "The Toy Machine" (Reverse). A tiny made-up machine language runs in the browser. Each
// letter of the flag is built with PUSH/XOR/ADD before PRINT, so reading the program doesn't show it. The
// program loads only 3 coal, so the machine stops after "KH{". Players read the interpreter, then give it
// more coal (edit TOY_PROGRAM in the Console) and run it again.
type Op = [string, number?];

function program(): Op[] {
  const r = rng("toy-machine");
  const ops: Op[] = [["COAL", 3]];
  for (const b of Buffer.from(flagFor("toy-machine"))) {
    const kind = randInt(r, 0, 2);
    const k = randInt(r, 1, 120);
    if (kind === 0) ops.push(["PUSH", b ^ k], ["PUSH", k], ["XOR"]);
    else if (kind === 1) ops.push(["PUSH", b - k], ["PUSH", k], ["ADD"]);
    else ops.push(["PUSH", b + k], ["PUSH", k], ["SUB"]);
    ops.push(["PRINT"]);
  }
  ops.push(["HALT"]);
  return ops;
}

export function GET() {
  return xmasPage(
    "The Toy Machine",
    `<p class="muted">North Pole · Factory floor</p><h1>🏭 The Toy Machine</h1><p>This old machine prints a secret message, one letter at a time. Each letter it prints burns one lump of coal. Lately it keeps stopping halfway.</p><button id="run">Run the machine</button><pre id="out" class="card" aria-live="polite">Press run.</pre>
<script>
// The program the elves loaded. Each step is [instruction, value].
var TOY_PROGRAM = ${js(program())};

// The machine itself.
function runToyMachine(program) {
  let coal = 0;
  let stack = [];
  let printed = "";
  for (const [op, value] of program) {
    if (op === "COAL") coal = value;
    else if (op === "PUSH") stack.push(value);
    else if (op === "ADD") { const b = stack.pop(), a = stack.pop(); stack.push(a + b); }
    else if (op === "SUB") { const b = stack.pop(), a = stack.pop(); stack.push(a - b); }
    else if (op === "XOR") { const b = stack.pop(), a = stack.pop(); stack.push(a ^ b); }
    else if (op === "PRINT") {
      if (coal <= 0) return printed + "\\n🔥 Out of coal! The machine stopped.";
      coal = coal - 1;
      printed += String.fromCharCode(stack.pop());
    }
    else if (op === "HALT") return printed + "\\n✅ Done.";
  }
  return printed;
}

document.getElementById("run").onclick = () => {
  document.getElementById("out").textContent = runToyMachine(TOY_PROGRAM);
};
</script>`,
  );
}
