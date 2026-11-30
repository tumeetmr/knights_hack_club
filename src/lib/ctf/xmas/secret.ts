import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * The repo is public, so the Christmas CTF never writes a flag into source code. Every flag, and every
 * random puzzle input, comes from an HMAC of a server secret. Anyone reading GitHub sees how a flag is
 * made, but not the flag. Set CTF_FLAG_SECRET to keep flags stable even if SESSION_SECRET is rotated.
 * Changing the secret changes every flag, so don't touch it while the contest is running.
 */
function secret() {
  const s = process.env.CTF_FLAG_SECRET || process.env.SESSION_SECRET;
  if (s) return s;
  if (process.env.NODE_ENV === "production") throw new Error("Set CTF_FLAG_SECRET (or SESSION_SECRET) for the Christmas CTF.");
  return "dev-only-xmas-secret";
}

export const hmac = (label: string) => createHmac("sha256", secret()).update(`xmas-ctf:${label}`).digest();

/** A short hex tag, unique per label. Added to flags so they can't be guessed from the phrase alone. */
export const tag = (label: string, length = 4) => hmac(label).toString("hex").slice(0, length);

/** `KH{phrase_3fa9}`. The phrase is readable; the suffix comes from the secret. */
export const xmasFlag = (slug: string, phrase: string) => `KH{${phrase}_${tag(`flag:${slug}`)}}`;

/** Seeded random numbers in [0, 1), the same on every request for the same label (mulberry32). */
export function rng(label: string) {
  let a = hmac(`rng:${label}`).readUInt32LE(0);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const randInt = (r: () => number, min: number, max: number) => min + Math.floor(r() * (max - min + 1));
export const pick = <T>(r: () => number, list: readonly T[]) => list[Math.floor(r() * list.length)];

export function shuffle<T>(r: () => number, list: T[]) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Signs a short value so a lab route can hand it to the browser and trust it when it comes back. */
export const sign = (label: string, value: string) => hmac(`sig:${label}:${value}`).toString("base64url").slice(0, 32);

export function verify(label: string, value: string, signature: string) {
  const want = Buffer.from(sign(label, value));
  const got = Buffer.from(signature);
  return want.length === got.length && timingSafeEqual(want, got);
}
