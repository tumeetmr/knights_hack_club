import { TIME_ZONE } from "@/lib/time-zone";

export type ContestStatus = "upcoming" | "live" | "paused" | "ended";

/**
 * The scheduled event's state (dates are optional; with none set this is always "live").
 * What players can actually play is boardMode below. Pure, so the player side can reuse it.
 */
export function contestStatus(
  c: { startAt: Date | null; endAt: Date | null; paused: boolean },
  now = new Date(),
): ContestStatus {
  if (c.endAt && now >= c.endAt) return "ended";
  if (c.paused) return "paused";
  if (c.startAt && now < c.startAt) return "upcoming";
  return "live";
}

type Schedule = { startAt: Date | null; endAt: Date | null; paused: boolean };

/** An event needs both a start and an end. Without one, the CTF is just always open. */
export const hasEvent = (c: { startAt: Date | null; endAt: Date | null }): c is { startAt: Date; endAt: Date } =>
  !!(c.startAt && c.endAt);

/** The event's window, for event-only scoring. Null when no event is scheduled. */
export const eventWindow = (c: { startAt: Date | null; endAt: Date | null }) =>
  hasEvent(c) ? { start: c.startAt, end: c.endAt } : null;

/**
 * What players can play right now:
 * - "open": every published challenge (no event scheduled, or the event is over)
 * - "countdown": an event is coming up; everything is hidden and the board shows a countdown
 * - "event": the event is running; only event challenges are shown
 * - "paused": the off switch; nothing is shown
 */
export type BoardMode = "open" | "countdown" | "event" | "paused";

export function boardMode(c: Schedule, now = new Date()): BoardMode {
  if (c.paused) return "paused";
  if (!hasEvent(c)) return "open";
  if (now < c.startAt) return "countdown";
  if (now < c.endAt) return "event";
  return "open";
}

/**
 * What an admin sees: never locked out. During a countdown they preview the event board, and while the
 * CTF is paused they see whatever would be open without the off switch.
 */
export function adminBoardMode(c: Schedule, now = new Date()): "open" | "event" {
  const mode = boardMode({ ...c, paused: false }, now);
  return mode === "countdown" ? "event" : mode === "paused" ? "open" : mode;
}

/** True when players are locked out right now (countdown or paused), so an admin would only be previewing. */
export const isLockedForPlayers = (mode: BoardMode) => mode === "countdown" || mode === "paused";

const partsIn = (date: Date) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)!.value;
  return {
    y: +get("year"),
    mo: +get("month"),
    d: +get("day"),
    h: +get("hour"),
    mi: +get("minute"),
  };
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Date -> "YYYY-MM-DDTHH:mm" as wall-clock time in Niagara, for <input type="datetime-local">. */
export function toLocalInput(date: Date | null): string {
  if (!date) return "";
  const p = partsIn(date);
  return `${p.y}-${pad(p.mo)}-${pad(p.d)}T${pad(p.h)}:${pad(p.mi)}`;
}

/** "YYYY-MM-DDTHH:mm" read as Niagara wall-clock time -> real Date. Null if blank or invalid. */
export function fromLocalInput(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const wanted = Date.UTC(y, mo - 1, d, h, mi);
  // Start from the naive UTC guess and correct by the zone offset (twice, for DST edges).
  let guess = wanted;
  for (let i = 0; i < 2; i++) {
    const p = partsIn(new Date(guess));
    guess += wanted - Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi);
  }
  const result = new Date(guess);
  return Number.isNaN(result.getTime()) ? null : result;
}

export function formatContestTime(date: Date | null): string {
  if (!date) return "None";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}
