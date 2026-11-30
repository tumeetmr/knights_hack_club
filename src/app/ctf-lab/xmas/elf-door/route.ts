import { NextRequest } from "next/server";
import { flagFor } from "@/lib/ctf/xmas/flags";
import { flagBlock, xmasPage } from "../../_lib/xmas-page";

// Christmas CTF "The Elf Door" (Web). An HTML comment says the door reads an X-Elf-Badge request header
// whose value is the lead reindeer's name. The address bar can't send headers, so players use fetch() in
// the Console (or any HTTP client) to send it.
export function GET(req: NextRequest) {
  const badge = req.headers.get("x-elf-badge")?.trim().toLowerCase();

  if (badge === "rudolph") {
    return xmasPage("Workshop", `<h1>🚪 Badge accepted</h1><p>Welcome to the workshop, elf.</p>${flagBlock(flagFor("elf-door"))}`);
  }

  const rejected = badge
    ? `<p class="card bad">🚫 Badge <code>${badge.slice(0, 20).replace(/[^\w-]/g, "")}</code> rejected. That's not who leads the sleigh.</p>`
    : "";
  return xmasPage(
    "The Elf Door",
    `<!-- TODO (elf IT): the door scanner reads the "X-Elf-Badge" request header.
     Badge value = name of the reindeer who leads the sleigh (the one with the shiny nose), all lowercase.
     Delete this note before Christmas Eve!! -->
<p class="muted">North Pole · Workshop entrance</p><h1>🚪 The Elf Door</h1><p>A small green door with a badge scanner. It doesn't open for you.</p><p class="card">🤖 <b>SCANNER:</b> No elf badge detected. Humans may not enter the workshop.</p>${rejected}<p class="muted">Elves have their badge sent automatically. You'll have to find another way.</p>`,
    { headers: { vary: "x-elf-badge" } },
  );
}
