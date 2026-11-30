import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getStudent } from "@/lib/auth/session";
import { SkipLink } from "@/components/skip-link";
import { CtfHeader } from "./_components/header";

export const metadata: Metadata = {
  title: "Christmas CTF | Knights Hack Club",
  description: "A festive capture the flag with Knights Hack Club. Register, solve challenges and climb the leaderboard.",
};

export default async function PlayerLayout({ children }: { children: ReactNode }) {
  const player = await getStudent();
  return (
    // `christmas` reskins everything inside with the seasonal palette (see globals.css). Drop it after the season.
    <div className="christmas flex flex-1 flex-col">
      <SkipLink />
      <CtfHeader player={player ? { name: player.name } : null} />
      <main id="main" tabIndex={-1} className="flex outline-none flex-1 flex-col gap-3 p-3 sm:gap-4 sm:p-4">{children}</main>
    </div>
  );
}
