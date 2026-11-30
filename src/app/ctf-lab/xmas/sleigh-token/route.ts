import { NextRequest } from "next/server";
import { flagFor } from "@/lib/ctf/xmas/flags";
import { sign, verify } from "@/lib/ctf/xmas/secret";
import { flagBlock, xmasPage } from "../../_lib/xmas-page";

// Christmas CTF "Sleigh Token" (Web). The cookie is a real JWT signed with HS256, so editing the payload
// alone fails. The bug: the server also accepts "alg": "none", which means "no signature needed".
// Players decode it (jwt.io or CyberChef), set alg to none and role to santa, drop the signature.
const COOKIE = "sleigh_token";
const PATH = "/ctf-lab/xmas/sleigh-token";
const enc = (v: object) => Buffer.from(JSON.stringify(v)).toString("base64url");

function issue() {
  const head = enc({ alg: "HS256", typ: "JWT" });
  const body = enc({ elf: `jingles_${Math.floor(Math.random() * 900 + 100)}`, role: "elf", iat: Math.floor(Date.now() / 1000) });
  return `${head}.${body}.${sign("sleigh-token", `${head}.${body}`)}`;
}

function read(token: string): { claims?: Record<string, unknown>; error?: string } {
  const [head, body, sig = ""] = token.trim().split(".");
  if (!head || !body) return { error: "That token is missing a part. A JWT is header.payload.signature." };
  let header: { alg?: unknown };
  let claims: Record<string, unknown>;
  try {
    header = JSON.parse(Buffer.from(head, "base64url").toString("utf8"));
    claims = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return { error: "The sleigh can't read that token. One of the parts isn't valid Base64URL JSON." };
  }
  if (!claims || typeof claims !== "object") return { error: "The payload should be a JSON object." };
  const alg = String(header?.alg ?? "").toLowerCase();
  // The deliberate bug: "none" skips the signature check entirely.
  if (alg === "none") return { claims };
  if (alg !== "hs256") return { error: `The sleigh doesn't know the algorithm "${String(header?.alg).slice(0, 20)}".` };
  if (!verify("sleigh-token", `${head}.${body}`, sig)) {
    return { error: "Signature check failed. Someone changed this token, and the signature no longer matches." };
  }
  return { claims };
}

const text = (v: unknown) => (typeof v === "string" ? v.slice(0, 24).replace(/[^\w-]/g, "") : "?");

export function GET(req: NextRequest) {
  const token = req.cookies.get(COOKIE)?.value;
  const intro = `<p class="muted">North Pole · Sleigh hangar</p><h1>🛷 Sleigh Controls</h1>`;

  if (!token) {
    const res = xmasPage(
      "Sleigh Controls",
      `${intro}<p>You've been issued a hangar token. It's saved in your browser as a cookie.</p><a class="btn" href="">Open the controls</a>`,
    );
    res.cookies.set(COOKIE, issue(), { path: PATH, sameSite: "lax" });
    return res;
  }

  let raw = token;
  try {
    raw = decodeURIComponent(token);
  } catch {}
  const { claims, error } = read(raw);
  if (error) {
    return xmasPage("Sleigh Controls", `${intro}<p class="card bad">🚫 ${error}</p><p class="muted">Delete the cookie to get a fresh token.</p>`);
  }
  if (claims!.role === "santa") {
    return xmasPage("Sleigh launched", `<h1>🦌✨ Ho ho ho!</h1><p>Welcome back, Santa. The sleigh is warming up.</p>${flagBlock(flagFor("sleigh-token"))}`);
  }
  return xmasPage(
    "Sleigh Controls",
    `${intro}<p>Signed in as <b>${text(claims!.elf)}</b> with role <b>${text(claims!.role)}</b>.</p><p class="card">🔒 Launch button: <b>santa</b> role only.</p><p class="muted">Your token is a JWT. It has three parts separated by dots. The middle part is just encoded, not encrypted.</p>`,
  );
}
