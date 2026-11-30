import type { CSSProperties } from "react";
import { redirect } from "next/navigation";
import { adminBoardMode, boardMode, contestStatus, eventWindow, formatContestTime, hasEvent, isLockedForPlayers } from "@/lib/ctf/contest";
import { registerHref } from "@/lib/auth/next";
import { getStudent } from "@/lib/auth/session";
import { isAdmin } from "@/lib/ctf/session";
import { getContest, getPlayerStanding, listPlayerSolves, listPublicChallenges } from "@/lib/ctf/queries";
import { MIN_PERCENT } from "@/lib/ctf/scoring";
import { AutoRefresh } from "./_components/auto-refresh";
import { ChallengeBoard } from "./_components/challenge-board";
import { Countdown } from "./_components/countdown";
import { SnowSky } from "./_components/snow-sky";

const modeChip = {
  countdown: ["Starts soon", "bg-knight-300 text-ink"],
  event: ["Live now", "bg-green-400 text-ink"],
  open: ["Open", "bg-white text-ink"],
  paused: ["Closed", "bg-amber-300 text-ink"],
} as const;

export default async function ChallengesPage() {
  const player = await getStudent();
  if (!player) redirect(registerHref("/ctf"));

  const [contest, admin] = await Promise.all([getContest(), isAdmin()]);
  // During the event only its challenges show, and your score and rank are the event's.
  // Admins are never locked out: during a countdown or while closed they get a preview of the board.
  const playerMode = boardMode(contest);
  const preview = admin && isLockedForPlayers(playerMode);
  const mode = preview ? adminBoardMode(contest) : playerMode;
  const during = mode === "event";
  // From the countdown on, the stats are about the event (0 to start with), not the regular CTF.
  const eventStats = during || mode === "countdown";
  const [list, mine, standing] = await Promise.all([
    listPublicChallenges(eventStats),
    listPlayerSolves(player.id),
    getPlayerStanding(player.id, eventStats ? eventWindow(contest) : null),
  ]);

  const eventOver = hasEvent(contest) && contestStatus(contest) === "ended";
  const [chipLabel, chipClass] = preview
    ? (["Admin preview", "bg-amber-300 text-ink"] as const)
    : mode === "open" && eventOver
      ? (["Event over", "bg-white text-ink"] as const)
      : modeChip[mode];
  const open = mode === "open" || mode === "event";

  const solvedIds = new Set(mine.map((s) => s.challengeId));
  const solvedHere = list.filter((c) => solvedIds.has(c.id)).length;
  const totalPoints = list.reduce((sum, c) => sum + c.points, 0);

  const stats = [
    [eventStats ? "Event score" : "Your score", String(standing?.score ?? 0)],
    [eventStats ? "Event rank" : "Rank", standing ? `#${standing.rank}` : "–"],
    ["Solved", `${solvedHere}/${list.length}`],
  ] as const;

  return (
    <>
      {during && <AutoRefresh every={30_000} />}

      <section className="relative overflow-clip rounded-[2rem] bg-ink text-white lg:rounded-[2.5rem]">
        <div className="bg-grid absolute inset-0" aria-hidden />
        <div className="absolute -right-32 -top-32 size-[320px] glow sm:size-[520px]" aria-hidden />
        <SnowSky />
        <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-28 sm:px-8 sm:pb-14 sm:pt-36">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-mono text-xs text-knight-300 sm:text-sm" aria-hidden>{"> ctf --ho-ho-ho 🎅"}</p>
            <span className={`rounded-full px-3 py-1 font-mono text-[0.6875rem] font-bold uppercase tracking-wider ${chipClass}`}>
              {during && <span className="mr-1.5 inline-block size-1.5 animate-pulse rounded-full bg-ink align-middle" aria-hidden />}
              {chipLabel}
            </span>
          </div>
          <h1 className="headline mt-4 text-[clamp(3.5rem,11vw,8.5rem)]">{contest.title}</h1>
          <p className="mt-4 text-white/70">
            Merry Christmas, <span className="font-bold text-white">{player.name}</span>.{" "}
            {hasEvent(contest) && !eventOver
              ? `${formatContestTime(contest.startAt)} → ${formatContestTime(contest.endAt)}`
              : eventOver
                ? "The event is over, and every challenge is open again. Keep playing for the all-time board."
                : "Open to everyone, anytime."}
          </p>

          <dl className="mt-8 grid max-w-xl grid-cols-3 gap-2 sm:gap-3">
            {stats.map(([k, v], i) => (
              <div key={k} className="rise rounded-2xl bg-white/10 p-3.5 ring-1 ring-white/15 sm:p-4" style={{ "--d": `${200 + i * 100}ms` } as CSSProperties}>
                <dt className="font-mono text-[0.625rem] uppercase tracking-wider text-white/55 sm:text-xs">{k}</dt>
                <dd className="headline mt-1 text-4xl tabular-nums sm:text-5xl">{v}</dd>
              </div>
            ))}
          </dl>

          {during && hasEvent(contest) && (
            <div className="mt-6">
              <p className="mb-2 font-mono text-xs uppercase tracking-wider text-white/55">Event ends in</p>
              <Countdown to={contest.endAt.toISOString()} />
            </div>
          )}
        </div>
      </section>

      <section className="rounded-[2rem] bg-paper lg:rounded-[2.5rem]">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
          {open ? (
            list.length ? (
              <>
                {preview && (
                  <p role="status" className="mb-6 rounded-2xl bg-amber-100 px-5 py-4 text-ink ring-1 ring-amber-300">
                    <strong>Admin preview.</strong>{" "}
                    {playerMode === "countdown" ? "The event hasn't started, so players still see the countdown." : "The CTF is closed, so players can't see this."}{" "}
                    Flags you submit here are checked but not recorded, so scores and points aren&apos;t affected.
                  </p>
                )}
                <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                  <h2 className="headline text-5xl sm:text-6xl">
                    Challenges <span aria-hidden>🎁</span>
                  </h2>
                  <p className="font-mono text-sm text-ink/60">
                    {list.length} challenges · {totalPoints} points
                  </p>
                </div>
                <p className="mb-5 max-w-2xl text-sm text-ink/60">
                  {during && "Event challenges only, until the event ends. "}
                  Points drop as more people solve a challenge (never below {MIN_PERCENT}% of the start), and your
                  score updates with them. Rare solves count the most; on a tie, whoever got there first ranks higher.
                  {during && " Everything you score here also counts on the all-time leaderboard."}
                </p>
                <ChallengeBoard challenges={list.map((c) => ({ ...c, solved: solvedIds.has(c.id) }))} />
              </>
            ) : (
              <Locked title="No challenges yet." body="The elves are still wrapping. Challenges haven't been published, so check back soon." />
            )
          ) : mode === "countdown" && hasEvent(contest) ? (
            <div className="grid justify-items-center gap-8 py-6 text-center">
              <Locked
                title="Unwrapping soon."
                body="The regular challenges are taking a break for the event. Get your tools ready: the event challenges appear under the tree the moment it begins, and everything comes back when it ends."
              />
              <div className="rounded-3xl bg-ink p-5 text-white">
                <Countdown to={contest.startAt.toISOString()} />
              </div>
            </div>
          ) : (
            <Locked title="Workshop closed." body="The organizers have closed the CTF for now. Challenges will be back soon." />
          )}
        </div>
      </section>
    </>
  );
}

function Locked({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto max-w-xl py-6 text-center">
      <h2 className="headline text-5xl sm:text-6xl">{title}</h2>
      <p className="mt-4 text-ink/65">{body}</p>
    </div>
  );
}
