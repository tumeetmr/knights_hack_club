import "server-only";
import { crc32, deflateSync, gzipSync } from "node:zlib";
import { flagFor } from "./flags";
import { pick, randInt, rng, shuffle } from "./secret";

// Puzzle inputs for the Christmas CTF. All of it is generated from the server secret (see secret.ts),
// so the data and answers are the same on every request but can't be worked out from the public repo.

const pad = (n: number) => String(n).padStart(2, "0");

const ELVES = ["Buddy", "Jingle", "Pepper", "Sparkle", "Twinkle", "Snowball", "Holly", "Tinsel", "Noel", "Cocoa", "Pip", "Ginger"];
const KIDS = [
  "Ava", "Noah", "Mia", "Liam", "Zoe", "Ethan", "Aria", "Lucas", "Maya", "Leo", "Nora", "Owen", "Ivy", "Eli", "Lily",
  "Kai", "Ruby", "Omar", "Sofia", "Ravi", "Hana", "Mateo", "Amara", "Jonah", "Priya", "Felix", "Chloe", "Yusuf", "Elena", "Theo",
];

// --- Crypto -----------------------------------------------------------------------------------------

const MORSE: Record<string, string> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..",
  M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-",
  Y: "-.--", Z: "--..", 0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...",
  8: "---..", 9: "----.",
};

/** Morse code written with bells (dots) and trees (dashes). */
export function jingleMorse() {
  const flag = flagFor("jingle-morse");
  const words = ["MERRY", "CHRISTMAS", "THE", "FLAG", "IS", ...flag.slice(3, -1).toUpperCase().split("_")];
  const cipher = words
    .map((w) => [...w].map((c) => MORSE[c].replace(/\./g, "🔔").replace(/-/g, "🎄")).join(" "))
    .join(" / ");
  return { flag, cipher };
}

const shiftLetters = (text: string, by: (i: number) => number) => {
  let i = 0;
  return text.replace(/[a-z]/gi, (c) => {
    const base = c <= "Z" ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + by(i++)) % 26 + 26) % 26 + base);
  });
};

/** Word n is Caesar-shifted by n. */
export function twelveDays() {
  const flag = flagFor("twelve-days");
  const words = ["on", "the", "twelfth", "day", "my", "true", "love", "gave", "to", "me", flag];
  return { flag, cipher: words.map((w, n) => shiftLetters(w, () => n + 1)).join(" ") };
}

/** Single-byte XOR with 0x25 (the $25 gift limit), written as hex. */
export function secretSanta() {
  const flag = flagFor("secret-santa");
  const cipher = [...Buffer.from(flag)].map((b) => (b ^ 0x25).toString(16).padStart(2, "0")).join(" ");
  return { flag, cipher };
}

/** Vigenère with the key BLITZEN. Non-letters pass through and don't use up a key letter (CyberChef's behaviour). */
export function reindeerCipher() {
  const flag = flagFor("reindeer-cipher");
  const key = "BLITZEN";
  return { flag, key, cipher: shiftLetters(flag, (i) => key.charCodeAt(i % key.length) - 65) };
}

const modPow = (base: bigint, exp: bigint, mod: bigint) => {
  const [zero, one] = [BigInt(0), BigInt(1)];
  let result = one;
  base %= mod;
  for (; exp > zero; exp >>= one, base = (base * base) % mod) if ((exp & one) === one) result = (result * base) % mod;
  return result;
};

/** Textbook RSA with tiny primes, one character at a time. */
export function tinyRsa() {
  const flag = flagFor("tiny-rsa");
  const p = BigInt(101), q = BigInt(113), e = BigInt(17);
  const n = p * q;
  const cipher = [...flag].map((c) => modPow(BigInt(c.charCodeAt(0)), e, n).toString());
  return { flag, n: Number(n), e: Number(e), cipher };
}

// --- Coding -------------------------------------------------------------------------------------------

/** Bakery log: sum what elves baked, minus what the Grinch stole. */
export function cookieLedger() {
  const r = rng("cookie-ledger");
  const lines: string[] = [];
  let total = 0;
  let day = 1;
  let minute = 8 * 60;
  for (let i = 0; i < 600; i++) {
    minute += randInt(r, 5, 45);
    if (minute >= 20 * 60) {
      day++;
      minute = 8 * 60 + randInt(r, 0, 30);
    }
    const time = `Dec ${pad(day)} ${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`;
    if (r() < 0.07) {
      const n = randInt(r, 10, 80);
      total -= n;
      lines.push(`${time}  The Grinch stole ${n} cookies`);
    } else {
      const n = randInt(r, 1, 99);
      total += n;
      lines.push(`${time}  ${pick(r, ELVES)} baked ${n} cookies`);
    }
  }
  return { flag: `KH{cookie_total_${total}}`, text: `NORTH POLE BAKERY LOG\n=====================\n${lines.join("\n")}\n` };
}

/** Kids with good and bad deeds. Sorted by (good - bad), the top kids' letters spell the whole flag, braces included. */
export function niceList() {
  const r = rng("nice-list");
  const flag = flagFor("nice-list");
  const secret = flag;
  const top = 95;
  const kids = [...secret].map((letter, i) => {
    const bad = randInt(r, 0, 25);
    return { score: top - i * 2, bad, letter };
  });
  const floor = top - secret.length * 2;
  const letters = "abcdefghijklmnopqrstuvwxyz_0123456789";
  for (let i = 0; i < 360; i++) {
    const bad = randInt(r, 0, 45);
    kids.push({ score: randInt(r, -30, floor - 1), bad, letter: pick(r, [...letters]) });
  }
  const list = shuffle(r, kids).map((k, i) => ({
    id: i + 1,
    name: `${pick(r, KIDS)} ${String.fromCharCode(65 + randInt(r, 0, 25))}.`,
    good_deeds: k.score + k.bad,
    bad_deeds: k.bad,
    letter: k.letter,
  }));
  return { flag, list };
}

/** Each letter is 9 bulbs: 8 bits (lit = 1) plus a parity bulb to throw away. */
export function brokenLights() {
  const flag = flagFor("broken-lights");
  const message = `Merry Christmas from the lights workshop! Your flag is ${flag} - happy decorating!`;
  const bulbs = [...Buffer.from(message)]
    .map((b) => {
      const bits = b.toString(2).padStart(8, "0");
      const parity = [...bits].filter((x) => x === "1").length % 2;
      return bits + parity;
    })
    .join("")
    .replace(/1/g, "*")
    .replace(/0/g, "-");
  return { flag, text: bulbs.match(/.{1,72}/g)!.join("\n") + "\n" };
}

/** A 41x41 maze with a few loops. The answer is the length of the shortest path from S to E. */
export function reindeerMaze() {
  const r = rng("reindeer-maze");
  const W = 41, H = 41;
  const g = Array.from({ length: H }, () => Array<string>(W).fill("#"));
  const stack: [number, number][] = [[1, 1]];
  g[1][1] = ".";
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const next = shuffle(r, [[2, 0], [-2, 0], [0, 2], [0, -2]]).find(
      ([dx, dy]) => x + dx > 0 && y + dy > 0 && x + dx < W - 1 && y + dy < H - 1 && g[y + dy][x + dx] === "#",
    );
    if (!next) {
      stack.pop();
      continue;
    }
    const [dx, dy] = next;
    g[y + dy / 2][x + dx / 2] = ".";
    g[y + dy][x + dx] = ".";
    stack.push([x + dx, y + dy]);
  }
  // Knock out some walls so there's more than one way through (and only the shortest counts).
  for (let k = 0; k < 70; k++) {
    const x = randInt(r, 1, W - 2), y = randInt(r, 1, H - 2);
    if ((x % 2) !== (y % 2)) g[y][x] = ".";
  }
  g[1][1] = "S";
  g[H - 2][W - 2] = "E";

  const dist = Array.from({ length: H }, () => Array<number>(W).fill(-1));
  dist[1][1] = 0;
  const queue: [number, number][] = [[1, 1]];
  for (let head = 0; head < queue.length; head++) {
    const [x, y] = queue[head];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (g[ny][nx] !== "#" && dist[ny][nx] < 0) {
        dist[ny][nx] = dist[y][x] + 1;
        queue.push([nx, ny]);
      }
    }
  }
  const steps = dist[H - 2][W - 2];
  return { steps, flag: flagFor("reindeer-maze"), text: g.map((row) => row.join("")).join("\n") + "\n" };
}

export type SpeedQuestion =
  | { type: "sacks"; gifts: number; per_sack: number }
  | { type: "cookies"; elves: number; each: number }
  | { type: "leftover"; candy: number; kids: number };

export const SPEED_COUNT = 100;
export const SPEED_LIMIT_MS = 10_000;

/** The speed test's questions for one attempt, rebuilt from the attempt's seed. */
export function speedQuestions(seed: string): SpeedQuestion[] {
  const r = rng(`speed:${seed}`);
  return Array.from({ length: SPEED_COUNT }, (): SpeedQuestion => {
    const kind = randInt(r, 0, 2);
    if (kind === 0) return { type: "sacks", gifts: randInt(r, 10, 999), per_sack: randInt(r, 3, 40) };
    if (kind === 1) return { type: "cookies", elves: randInt(r, 2, 60), each: randInt(r, 2, 60) };
    return { type: "leftover", candy: randInt(r, 20, 999), kids: randInt(r, 3, 30) };
  });
}

export const speedAnswer = (q: SpeedQuestion) =>
  q.type === "sacks" ? Math.ceil(q.gifts / q.per_sack) : q.type === "cookies" ? q.elves * q.each : q.candy % q.kids;

// --- Forensics ----------------------------------------------------------------------------------------

/** A Christmas card. The flag is drawn first, in the background colour, and the tree is painted over it. */
export function holidayCardSvg() {
  const flag = flagFor("holiday-card");
  const r = rng("holiday-card");
  const snow = Array.from({ length: 60 }, () => `<circle cx="${randInt(r, 0, 600)}" cy="${randInt(r, 0, 330)}" r="${randInt(r, 1, 3)}" fill="#fff" opacity="0.8"/>`).join("");
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">
  <title>Season's Greetings from Knights Hack</title>
  <rect width="600" height="400" fill="#0b3d2e"/>
  <text x="300" y="250" text-anchor="middle" font-family="monospace" font-size="13" fill="#0b3d2e">${flag}</text>
  ${snow}
  <rect y="330" width="600" height="70" fill="#f8fafc"/>
  <rect x="285" y="300" width="30" height="40" fill="#78350f"/>
  <polygon points="300,60 200,200 240,200 170,300 430,300 360,200 400,200" fill="#15803d"/>
  <polygon points="300,40 306,56 323,56 309,66 314,82 300,72 286,82 291,66 277,56 294,56" fill="#facc15"/>
  <circle cx="260" cy="230" r="7" fill="#dc2626"/><circle cx="335" cy="255" r="7" fill="#facc15"/>
  <circle cx="300" cy="160" r="7" fill="#dc2626"/><circle cx="230" cy="280" r="7" fill="#3b82f6"/>
  <circle cx="370" cy="285" r="7" fill="#dc2626"/>
  <text x="300" y="375" text-anchor="middle" font-family="Georgia, serif" font-size="28" fill="#b91c1c">Merry Christmas from Knights Hack!</text>
</svg>
`;
}

const pdfText = (s: string) => s.replace(/[\\()]/g, "\\$&");

/** A one-page PDF letter. The flag is real text with a black rectangle drawn on top of it. */
export function redactedLetterPdf() {
  const flag = flagFor("redacted-letter");
  const lines: [number, string, number?][] = [
    [720, "NORTH POLE WORKSHOP  -  OFFICE OF SANTA CLAUS", 14],
    [690, "To: All Workshop Elves"],
    [672, "Re: Christmas Eve launch codes  (CONFIDENTIAL)"],
    [640, "Dear Elves,"],
    [616, "The sleigh launches at midnight. Reindeer are fed, the route is planned,"],
    [600, "and the toy count is final. To start the sleigh's engine you will need"],
    [584, "the launch code below. Do not share it with anyone, especially the Grinch."],
    [552, `Launch code: ${flag}`],
    [520, "This letter has been redacted for your safety. Ho ho ho!"],
    [490, "- S. Claus"],
  ];
  const text = lines.map(([y, s, size = 12]) => `BT /F1 ${size} Tf 72 ${y} Td (${pdfText(s)}) Tj ET`).join("\n");
  const stream = `${text}\n0 0 0 rg 66 545 470 22 re f\n`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(stream)} >>\nstream\n${stream}endstream`,
  ];
  let out = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(Buffer.byteLength(out));
    out += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = Buffer.byteLength(out);
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`;
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, "latin1");
}

/** A plain (stored, uncompressed) ZIP archive. */
function zip(files: [string, string][]) {
  const parts: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  // 2026-12-24 23:59, DOS format.
  const time = (23 << 11) | (59 << 5);
  const date = ((2026 - 1980) << 9) | (12 << 5) | 24;
  for (const [name, content] of files) {
    const data = Buffer.from(content);
    const nameBuf = Buffer.from(name);
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(10, 4);
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(date, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    parts.push(local, nameBuf, data);

    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(20, 4);
    entry.writeUInt16LE(10, 6);
    entry.writeUInt16LE(time, 12);
    entry.writeUInt16LE(date, 14);
    entry.writeUInt32LE(crc, 16);
    entry.writeUInt32LE(data.length, 20);
    entry.writeUInt32LE(data.length, 24);
    entry.writeUInt16LE(nameBuf.length, 28);
    entry.writeUInt32LE(offset, 42);
    central.push(entry, nameBuf);
    offset += 30 + nameBuf.length + data.length;
  }
  const dir = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(dir.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, dir, end]);
}

/** "present.png", which is really a ZIP archive. */
export function notAPresentZip() {
  const flag = flagFor("not-a-present");
  return zip([
    ["README.txt", "If you're reading this, you figured out this was never a picture.\nThe good stuff is in the workshop folder.\n"],
    ["wishlists/ava.txt", "Dear Santa,\nA telescope please. I've been very good (mostly).\n- Ava\n"],
    ["wishlists/noah.txt", "Dear Santa,\nA robot kit and a puppy. The puppy is optional. Not really.\n- Noah\n"],
    ["workshop/secret-plans.txt", `TOP SECRET WORKSHOP PLANS\n\nSleigh upgrade: heated seats, cup holder for cocoa.\nVault code: ${flag}\n`],
  ]);
}

/** A recorded browser session (HAR). The naughty-list backup download holds the flag, gzipped and base64'd. */
export function elfTrafficHar() {
  const flag = flagFor("elf-traffic");
  const host = "https://elfnet.northpole.example";
  let clock = Date.UTC(2026, 11, 20, 14, 2, 11);
  const entries: unknown[] = [];
  const add = (
    method: string,
    path: string,
    mimeType: string,
    text = "",
    opts: { status?: number; body?: string; encoding?: string; size?: number } = {},
  ) => {
    clock += 180 + (entries.length * 977) % 1400;
    const size = opts.size ?? Buffer.byteLength(text);
    entries.push({
      startedDateTime: new Date(clock).toISOString(),
      time: 40 + (entries.length * 31) % 200,
      request: {
        method,
        url: host + path,
        httpVersion: "HTTP/2",
        headers: [
          { name: "user-agent", value: "Mozilla/5.0 (ElfOS 12) SleighKit/2026" },
          ...(opts.body ? [{ name: "content-type", value: "application/json" }] : []),
        ],
        queryString: [],
        cookies: [],
        headersSize: -1,
        bodySize: opts.body ? Buffer.byteLength(opts.body) : 0,
        ...(opts.body ? { postData: { mimeType: "application/json", text: opts.body } } : {}),
      },
      response: {
        status: opts.status ?? 200,
        statusText: opts.status === 401 ? "Unauthorized" : "OK",
        httpVersion: "HTTP/2",
        headers: [{ name: "content-type", value: mimeType }],
        cookies: [],
        content: { size, mimeType, ...(text ? { text } : {}), ...(opts.encoding ? { encoding: opts.encoding } : {}) },
        redirectURL: "",
        headersSize: -1,
        bodySize: size,
      },
      cache: {},
      timings: { blocked: 1, dns: -1, connect: -1, send: 0, wait: 30, receive: 5, ssl: -1 },
    });
  };

  add("GET", "/", "text/html", "<!doctype html><title>ElfNet</title><h1>ElfNet Staff Portal</h1>");
  add("GET", "/static/app.css", "text/css", "", { size: 18342 });
  add("GET", "/static/app.js", "application/javascript", "", { size: 90211 });
  add("GET", "/static/logo-candy-cane.svg", "image/svg+xml", "", { size: 2210 });
  add("GET", "/fonts/jolly.woff2", "font/woff2", "", { size: 44120 });
  add("POST", "/api/login", "application/json", '{"ok":false,"error":"wrong password"}', { status: 401, body: '{"username":"pepper","password":"candycane"}' });
  add("POST", "/api/login", "application/json", '{"ok":true,"user":"pepper","role":"elf"}', { body: '{"username":"pepper","password":"candycane123"}' });
  add("GET", "/api/me", "application/json", '{"user":"pepper","role":"elf","team":"Toy QA"}');
  for (let page = 1; page <= 3; page++) {
    const toys = Array.from({ length: 4 }, (_, i) => ({ id: page * 10 + i, name: ["Robot", "Yo-yo", "Train set", "Puzzle"][i], built: true }));
    add("GET", `/api/toys?page=${page}`, "application/json", JSON.stringify({ page, toys }));
  }
  add("GET", "/static/img/reindeer-1.jpg", "image/jpeg", "", { size: 120440 });
  add("GET", "/static/img/reindeer-2.jpg", "image/jpeg", "", { size: 98012 });
  add("GET", "/api/backups", "application/json", JSON.stringify({ backups: [{ file: "naughty-list-2026.json.gz", size: "1 KB", owner: "santa" }] }));
  const backup = gzipSync(
    JSON.stringify({
      exported_by: "pepper",
      exported_at: "2026-12-20T14:03:40Z",
      naughty: ["The Grinch", "Kevin M.", "Whoever ate Rudolph's carrots"],
      note: `Backup verification code: ${flag}`,
    }),
  );
  add("GET", "/api/backups/naughty-list-2026.json.gz", "application/gzip", backup.toString("base64"), { encoding: "base64", size: backup.length });
  add("POST", "/api/logout", "application/json", '{"ok":true}', { body: "{}" });

  return {
    log: {
      version: "1.2",
      creator: { name: "ElfFox DevTools", version: "26.12" },
      pages: [{ startedDateTime: new Date(Date.UTC(2026, 11, 20, 14, 2, 11)).toISOString(), id: "page_1", title: "ElfNet Staff Portal", pageTimings: {} }],
      entries,
    },
  };
}

/** A night-sky PNG. The flag is hidden in the lowest bit of each pixel's red value. */
export function snowflakePng() {
  const flag = flagFor("snowflake-pixels");
  const W = 320, H = 200;
  const r = rng("snowflake-pixels");
  const px = Buffer.alloc(W * H * 3);
  const set = (x: number, y: number, c: [number, number, number]) => {
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    px.set(c, (y * W + x) * 3);
  };
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const ground = y > 160 + Math.round(6 * Math.sin(x / 30));
      set(x, y, ground ? [236, 242, 248] : [12 + (y >> 3), 20 + (y >> 2), 60 + (y >> 1)]);
    }
  }
  for (let ty = 0; ty < 90; ty++) {
    const half = Math.floor(ty * 0.55);
    for (let dx = -half; dx <= half; dx++) set(240 + dx, 75 + ty, [21, 128 - (ty >> 2), 61]);
  }
  for (let ty = 0; ty < 12; ty++) for (let dx = -5; dx <= 5; dx++) set(240 + dx, 165 + ty, [120, 53, 15]);
  for (let i = 0; i < 160; i++) {
    const x = randInt(r, 0, W - 1), y = randInt(r, 0, 170), size = r() < 0.2 ? 1 : 0;
    for (let dy = -size; dy <= size; dy++) for (let dx = -size; dx <= size; dx++) set(x + dx, y + dy, [255, 255, 255]);
  }

  const message = Buffer.concat([Buffer.from(flag), Buffer.from([0])]);
  let bit = 0;
  for (const byte of message) {
    for (let b = 7; b >= 0; b--, bit++) px[bit * 3] = (px[bit * 3] & 0xfe) | ((byte >> b) & 1);
  }

  return pngFile(W, H, px);
}


/** Encodes raw RGB pixels as a PNG. `text` adds tEXt metadata chunks (keyword, value), stored uncompressed. */
function pngFile(W: number, H: number, px: Buffer, text: [string, string][] = []) {
  const raw = Buffer.alloc((W * 3 + 1) * H);
  for (let y = 0; y < H; y++) px.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3);
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    ...text.map(([k, v]) => chunk("tEXt", Buffer.from(`${k}\0${v}`, "latin1"))),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// --- Warm-ups (50 points each) ----------------------------------------------------------------------

/** A letter to Santa, Base64-encoded. */
export function letterInCode() {
  const flag = flagFor("santa-letter");
  const letter = `Dear Santa,\n\nI have been very good this year. I fed the reindeer and only ate SOME of the cookies.\nPlease bring me a laptop so I can learn to code.\n\nPS: the elves asked me to pass on this secret code: ${flag}\n\nLove, Pip`;
  return { flag, cipher: Buffer.from(letter).toString("base64") };
}

/** The flag as decimal character codes, one per advent-calendar door. */
export function adventNumbers() {
  const flag = flagFor("advent-numbers");
  return { flag, cipher: [...flag].map((c) => c.charCodeAt(0)).join(" ") };
}

const GIFTS = ["🎄", "⭐", "🔔", "🧦", "🍪", "⛄", "🦌", "🕯️"];

/** A wall of Christmas emoji. Count the presents. */
export function presentCount() {
  const r = rng("present-count");
  let count = 0;
  const rows: string[] = [];
  for (let y = 0; y < 40; y++) {
    let row = "";
    for (let x = 0; x < 30; x++) {
      if (r() < 0.18) {
        count++;
        row += "🎁";
      } else row += pick(r, GIFTS);
    }
    rows.push(row);
  }
  return { flag: `KH{present_count_${count}}`, text: `SANTA'S SACK (top view)\n=======================\n${rows.join("\n")}\n` };
}

/** Every elf badge clocks in twice (in and out) except one elf who never clocked out. */
export function oddElf() {
  const r = rng("odd-elf");
  const ids = new Set<number>();
  while (ids.size < 200) ids.add(randInt(r, 1000, 9999));
  const list = [...ids];
  const odd = list[randInt(r, 0, list.length - 1)];
  const badges = shuffle(r, list.flatMap((id) => (id === odd ? [id] : [id, id])));
  return { flag: `KH{odd_elf_${odd}}`, text: `WORKSHOP TIME CLOCK - badge scans, Dec 23\n=========================================\n${badges.map((b) => `ELF-${b}`).join("\n")}\n` };
}

/** A photo of a snowman. The flag is in its metadata (a PNG tEXt chunk), not in the pixels. */
export function elfSelfiePng() {
  const W = 240, H = 240;
  const px = Buffer.alloc(W * H * 3);
  const set = (x: number, y: number, c: [number, number, number]) => {
    if (x >= 0 && y >= 0 && x < W && y < H) px.set(c, (y * W + x) * 3);
  };
  const circle = (cx: number, cy: number, rad: number, c: [number, number, number]) => {
    for (let y = cy - rad; y <= cy + rad; y++) for (let x = cx - rad; x <= cx + rad; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= rad * rad) set(x, y, c);
  };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) set(x, y, y > 190 ? [240, 245, 250] : [30 + (y >> 3), 60 + (y >> 2), 120 + (y >> 2)]);
  circle(120, 165, 45, [250, 250, 252]);
  circle(120, 95, 32, [250, 250, 252]);
  circle(110, 88, 4, [20, 20, 20]);
  circle(130, 88, 4, [20, 20, 20]);
  for (let x = 0; x < 16; x++) for (let y = -2; y <= 2; y++) set(121 + x, 98 + y, [245, 130, 32]);
  for (let x = 85; x <= 155; x++) for (let y = 118; y <= 126; y++) set(x, y, [200, 30, 40]);
  return pngFile(W, H, px, [
    ["Title", "Me and my snowman"],
    ["Author", "Pip the Elf"],
    ["Software", "SnowCam 2.0"],
    ["Comment", `Secret code for my friends: ${flagFor("elf-selfie")}`],
  ]);
}

/** The workshop door's access log. The Grinch's one successful visit has the flag in its URL, URL-encoded. */
export function workshopLogs() {
  const r = rng("workshop-logs");
  const users = ["buddy", "jingle", "pepper", "sparkle", "twinkle", "holly", "tinsel", "cocoa", "pip", "ginger"];
  const paths = ["/toys/list", "/toys/paint", "/sleigh/status", "/reindeer/feed", "/cocoa/refill", "/wrapping/paper", "/list/check", "/mail/sort"];
  const flagParam = encodeURIComponent(flagFor("workshop-logs"));
  const lines: string[] = [];
  let sec = 18 * 3600;
  const grinchAt = new Set([randInt(r, 400, 430), randInt(r, 431, 460), randInt(r, 461, 490)]);
  const grinchLast = Math.max(...grinchAt);
  for (let i = 0; i < 700; i++) {
    sec += randInt(r, 10, 110);
    const t = `2026-12-${23 + Math.floor(sec / 86400)} ${pad(Math.floor(sec / 3600) % 24)}:${pad(Math.floor(sec / 60) % 60)}:${pad(sec % 60)}`;
    const ip = `10.24.${randInt(r, 0, 9)}.${randInt(r, 2, 250)}`;
    if (grinchAt.has(i)) {
      const ok = i === grinchLast;
      const path = ok ? `/vault/open?pin=1225&note=${flagParam}` : `/vault/open?pin=${pad(randInt(r, 0, 99))}${pad(randInt(r, 0, 99))}`;
      lines.push(`${t}  203.0.113.66  user=grinch  GET ${path}  ${ok ? 200 : 403}`);
    } else {
      lines.push(`${t}  ${ip}  user=${pick(r, users)}  GET ${pick(r, paths)}  ${r() < 0.04 ? 404 : 200}`);
    }
  }
  return `# Santa's Workshop - front door access log\n# time  ip  user  request  status\n${lines.join("\n")}\n`;
}
