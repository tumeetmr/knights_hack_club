import { boardMode, contestStatus, formatContestTime, hasEvent } from "@/lib/ctf/contest";

type Contest = { startAt: Date | null; endAt: Date | null; paused: boolean };

/** What players see right now, as a badge plus one sentence. `live` marks the event as running. */
export function describeStatus(c: Contest) {
  const mode = boardMode(c);
  const eventOver = hasEvent(c) && contestStatus(c) === "ended";
  switch (mode) {
    case "paused":
      return {
        label: "Closed",
        live: false,
        badge: "bg-amber-100 text-amber-900 ring-amber-700/20",
        text: "Players can't see challenges or submit flags until you reopen it.",
      };
    case "countdown":
      return {
        label: "Event scheduled",
        live: false,
        badge: "bg-knight-50 text-knight-900 ring-knight-500/30",
        text: `All challenges are hidden and players see a countdown. Event challenges unlock ${formatContestTime(c.startAt)}.`,
      };
    case "event":
      return {
        label: "Event live",
        live: true,
        badge: "bg-green-100 text-green-900 ring-green-700/20",
        text: `Only event challenges are showing, until ${formatContestTime(c.endAt)}. Then every challenge comes back.`,
      };
    case "open":
      return eventOver
        ? {
            label: "Event over",
            live: false,
            badge: "bg-ink text-white ring-ink",
            text: `The event ended ${formatContestTime(c.endAt)}. Every challenge is open again, and the event's results are frozen on the leaderboard.`,
          }
        : {
            label: "Open",
            live: false,
            badge: "bg-green-100 text-green-900 ring-green-700/20",
            text: "Every published challenge is open, anytime. Schedule an event in Settings.",
          };
  }
}
