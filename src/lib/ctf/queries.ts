import "server-only";
import { and, asc, desc, eq, gte, ilike, lt, or, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { challenges, contest, players, solves } from "@/db/schema";
import { challengeValue, eventChallengeValue } from "./scoring";

/** The event window, when a query should count only the event (see contest.eventWindow). */
export type EventWindow = { start: Date; end: Date };

export async function getContest() {
  const db = await getDb();
  const [row] = await db.select().from(contest).where(eq(contest.id, 1));
  return row;
}

export async function listChallenges() {
  const db = await getDb();
  return db.select().from(challenges).orderBy(asc(challenges.position), asc(challenges.id));
}

const solveCount = sql<number>`(select count(*)::int from ${solves} where ${solves.challengeId} = ${challenges.id})`;

/** Every challenge with how many players solved it, for the admin list. */
export async function listChallengesWithSolves() {
  const db = await getDb();
  return db
    .select({
      id: challenges.id,
      title: challenges.title,
      category: challenges.category,
      points: challenges.points,
      value: challengeValue,
      location: challenges.location,
      published: challenges.published,
      event: challenges.event,
      solveCount,
    })
    .from(challenges)
    .orderBy(asc(challenges.position), asc(challenges.id));
}

export async function getChallenge(id: number) {
  const db = await getDb();
  const [row] = await db.select().from(challenges).where(eq(challenges.id, id));
  return row;
}

// --- Player side -----------------------------------------------------------

/**
 * Published challenge list for the board: no flag, description or admin notes. `points` is the current value.
 * `eventOnly` while the event runs, so the regular challenges step aside.
 */
export async function listPublicChallenges(eventOnly = false) {
  const db = await getDb();
  return db
    .select({
      id: challenges.id,
      title: challenges.title,
      category: challenges.category,
      points: challengeValue,
      basePoints: challenges.points,
      solveCount,
    })
    .from(challenges)
    .where(and(eq(challenges.published, true), eventOnly ? eq(challenges.event, true) : undefined))
    .orderBy(asc(challenges.position), asc(challenges.id));
}

/** One published challenge for its detail page, without flag or admin notes. `points` is the current value. */
export async function getPublicChallenge(id: number, eventOnly = false) {
  const db = await getDb();
  const [row] = await db
    .select({
      id: challenges.id,
      title: challenges.title,
      category: challenges.category,
      description: challenges.description,
      hint: challenges.hint,
      url: challenges.url,
      event: challenges.event,
      points: challengeValue,
      basePoints: challenges.points,
    })
    .from(challenges)
    .where(and(eq(challenges.id, id), eq(challenges.published, true), eventOnly ? eq(challenges.event, true) : undefined));
  return row;
}

/** Everyone who solved a challenge, earliest first. */
export async function listSolvers(challengeId: number, limit = 200) {
  const db = await getDb();
  return db
    .select({ playerId: players.id, name: players.name, solvedAt: solves.solvedAt })
    .from(solves)
    .innerJoin(players, eq(players.id, solves.playerId))
    .where(eq(solves.challengeId, challengeId))
    .orderBy(asc(solves.solvedAt), asc(solves.id))
    .limit(limit);
}

/** A player's solves with what each is worth now. */
export async function listPlayerSolves(playerId: number) {
  const db = await getDb();
  return db
    .select({ challengeId: solves.challengeId, points: challengeValue })
    .from(solves)
    .innerJoin(challenges, eq(challenges.id, solves.challengeId))
    .where(eq(solves.playerId, playerId));
}

/** A player's solves for their profile, newest first, with titles and what each is worth now. */
export async function listPlayerSolveHistory(playerId: number) {
  const db = await getDb();
  return db
    .select({
      challengeId: solves.challengeId,
      title: challenges.title,
      category: challenges.category,
      points: challengeValue,
      solvedAt: solves.solvedAt,
    })
    .from(solves)
    .innerJoin(challenges, eq(challenges.id, solves.challengeId))
    .where(eq(solves.playerId, playerId))
    .orderBy(desc(solves.solvedAt), desc(solves.id));
}

export type LeaderboardRow = {
  playerId: number;
  name: string;
  score: number;
  solved: number;
  lastSolveAt: Date;
};

/**
 * Ranked by score, then by who reached it first. Players with no solves, and admins, are left off.
 * With an event window: only event challenges solved during the event, valued by event solves only,
 * so the event's results never change afterwards. Without one: everything, all time.
 */
export async function getLeaderboard(limit = 100, event?: EventWindow | null): Promise<LeaderboardRow[]> {
  const db = await getDb();
  const score = sql<number>`sum(${event ? eventChallengeValue(event) : challengeValue})::int`;
  const last = sql<Date>`max(${solves.solvedAt})`.mapWith((v) => new Date(v));
  return db
    .select({
      playerId: players.id,
      name: players.name,
      score,
      solved: sql<number>`count(*)::int`,
      lastSolveAt: last,
    })
    .from(solves)
    .innerJoin(players, eq(players.id, solves.playerId))
    .innerJoin(challenges, eq(challenges.id, solves.challengeId))
    .where(and(eq(players.isAdmin, false), event ? inEvent(event) : undefined))
    .groupBy(players.id, players.name)
    .orderBy(desc(score), asc(last), asc(players.id))
    .limit(limit);
}

const inEvent = (w: EventWindow) =>
  and(eq(challenges.event, true), gte(solves.solvedAt, w.start), lt(solves.solvedAt, w.end));

/** A player's score and 1-based place among non-admins (same ordering as getLeaderboard), or null with no solves. */
export async function getPlayerStanding(playerId: number, event?: EventWindow | null): Promise<{ rank: number; score: number } | null> {
  const db = await getDb();
  const value = event ? eventChallengeValue(event) : challengeValue;
  const filter = event ? sql`and ${inEvent(event)}` : sql``;
  const rows = await db.execute<{ rank: number; score: number }>(sql`
    with t as (
      select ${solves.playerId} as player_id, sum(${value}) as score, max(${solves.solvedAt}) as last
      from ${solves}
      join ${challenges} on ${challenges.id} = ${solves.challengeId}
      join ${players} on ${players.id} = ${solves.playerId}
      -- Admins are left off the boards, but still see their own score (ranked against the players).
      where (${players.isAdmin} = false or ${players.id} = ${playerId}) ${filter}
      group by ${solves.playerId}
    )
    select me.score::int as score, (
      select count(*)::int from t o
      where o.score > me.score
         or (o.score = me.score and (o.last < me.last or (o.last = me.last and o.player_id < me.player_id)))
    ) + 1 as rank
    from t me where me.player_id = ${playerId}
  `);
  return rows[0] ? { rank: Number(rows[0].rank), score: Number(rows[0].score) } : null;
}

/** All-time leaderboard position, or null with no solves. */
export async function getPlayerRank(playerId: number): Promise<number | null> {
  return (await getPlayerStanding(playerId))?.rank ?? null;
}

export async function countPlayers() {
  const db = await getDb();
  const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(players);
  return row.n;
}

// --- Admin side ------------------------------------------------------------

export async function countSolves() {
  const db = await getDb();
  const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(solves);
  return row.n;
}

/** Latest correct flags, newest first, for the admin activity feed. `points` is the current value. */
export async function listRecentSolves(limit = 8) {
  const db = await getDb();
  return db
    .select({
      id: solves.id,
      player: players.name,
      challenge: challenges.title,
      points: challengeValue,
      solvedAt: solves.solvedAt,
    })
    .from(solves)
    .innerJoin(players, eq(players.id, solves.playerId))
    .innerJoin(challenges, eq(challenges.id, solves.challengeId))
    .orderBy(desc(solves.solvedAt), desc(solves.id))
    .limit(limit);
}

/** Registered players with their score, highest first. `search` matches name or email. */
export async function listPlayersForAdmin(search = "") {
  const db = await getDb();
  // A player with no solves has no challenge row joined; the value expression is null there.
  const score = sql<number>`coalesce(sum(case when ${challenges.id} is null then null else ${challengeValue} end), 0)::int`;
  const term = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
  return db
    .select({
      id: players.id,
      name: players.name,
      email: players.email,
      createdAt: players.createdAt,
      score,
      solved: sql<number>`count(${solves.id})::int`,
    })
    .from(players)
    .leftJoin(solves, eq(solves.playerId, players.id))
    .leftJoin(challenges, eq(challenges.id, solves.challengeId))
    .where(search ? or(ilike(players.name, term), ilike(players.email, term)) : undefined)
    .groupBy(players.id)
    .orderBy(desc(score), asc(players.createdAt))
    .limit(500);
}
