import type { Metadata } from "next";
import { getStudent } from "@/lib/auth/session";
import { loadBoard } from "@/lib/ctf/board";
import { LiveLeaderboard } from "./live-leaderboard";

export const metadata: Metadata = { title: "Leaderboard | Knights Hack CTF" };

export default async function LeaderboardPage({ searchParams }: PageProps<"/ctf/leaderboard">) {
  const { board } = await searchParams;
  const [player, initial] = await Promise.all([getStudent(), loadBoard(typeof board === "string" ? board : null)]);
  // Remount on tab change so polling and animations start fresh for the other board.
  return <LiveLeaderboard key={initial.kind} initial={initial} me={player?.id ?? null} />;
}
