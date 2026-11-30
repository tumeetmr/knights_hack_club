import "server-only";
import { contestStatus, eventWindow, type ContestStatus } from "./contest";
import { countPlayers, getContest, getLeaderboard } from "./queries";

export type BoardKind = "event" | "all";

export type BoardData = {
  kind: BoardKind;
  /** The event's name when there is an event to show a tab for, otherwise null (no tabs). */
  eventTitle: string | null;
  status: ContestStatus;
  registered: number;
  rows: { playerId: number; name: string; score: number; solved: number }[];
};

/**
 * One leaderboard for the page and its live polling. With an event scheduled, the default is the event
 * board until it ends, then all-time; either can be picked with ?board=. Event results only count the
 * event window, so they're final once it closes.
 */
export async function loadBoard(requested?: string | null): Promise<BoardData> {
  const contest = await getContest();
  const window = eventWindow(contest);
  const status = contestStatus(contest);
  const kind: BoardKind =
    window && (requested === "event" || (requested !== "all" && status !== "ended")) ? "event" : "all";
  const [rows, registered] = await Promise.all([getLeaderboard(100, kind === "event" ? window : null), countPlayers()]);
  return {
    kind,
    eventTitle: window ? contest.title : null,
    status,
    registered,
    rows: rows.map(({ playerId, name, score, solved }) => ({ playerId, name, score, solved })),
  };
}
