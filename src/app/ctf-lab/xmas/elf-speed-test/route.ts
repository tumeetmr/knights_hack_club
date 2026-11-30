import { randomBytes } from "node:crypto";
import { NextRequest } from "next/server";
import { flagFor } from "@/lib/ctf/xmas/flags";
import { SPEED_COUNT, SPEED_LIMIT_MS, speedAnswer, speedQuestions } from "@/lib/ctf/xmas/puzzles";
import { sign, verify } from "@/lib/ctf/xmas/secret";
import { json, xmasPage } from "../../_lib/xmas-page";

// Christmas CTF "Elf Speed Test" (Coding, hardest coding). Answer 100 word problems in 10 seconds. Nobody
// types that fast, so players write a script: fetch the questions, compute answers, POST them back.
// The token is signed, so the questions can't be swapped and the clock can't be reset.
const BASE = "/ctf-lab/xmas/elf-speed-test";

export function GET(req: NextRequest) {
  if (req.nextUrl.searchParams.has("start")) {
    const value = `${randomBytes(8).toString("hex")}.${Date.now()}`;
    return json({
      rules: `Answer all ${SPEED_COUNT} questions within ${SPEED_LIMIT_MS / 1000} seconds of getting them.`,
      how_to_answer: `POST ${BASE} with JSON {"token": "...", "answers": [number, number, ...]} in the same order as the questions.`,
      question_types: {
        sacks: "How many sacks are needed to carry all the gifts? A sack holds per_sack gifts. A half-full sack still counts.",
        cookies: "How many cookies in total, if each elf bakes `each` cookies?",
        leftover: "Candy is shared equally between kids, whole pieces only. How many pieces are left over?",
      },
      token: `${value}.${sign("speed", value)}`,
      questions: speedQuestions(value.split(".")[0]),
    });
  }
  return xmasPage(
    "Elf Speed Test",
    `<p class="muted">North Pole · Hiring office</p><h1>⏱️ Elf Speed Test</h1><p>To work in Santa's workshop, you must answer <b>${SPEED_COUNT}</b> quick questions in <b>${SPEED_LIMIT_MS / 1000} seconds</b>. Real elves do it easily. Can you?</p><p><a class="btn" href="?start">Start the test</a></p><p class="card muted">The test page is plain JSON. Read the rules inside it carefully. The timer starts the moment you open it.</p>`,
  );
}

export async function POST(req: NextRequest) {
  let body: { token?: unknown; answers?: unknown };
  try {
    body = JSON.parse((await req.text()).slice(0, 20_000));
  } catch {
    return json({ error: 'Send JSON like {"token": "...", "answers": [1, 2, 3]}. Did you JSON.stringify it?' }, 400);
  }
  const parts = typeof body?.token === "string" ? body.token.split(".") : [];
  if (parts.length !== 3 || !verify("speed", `${parts[0]}.${parts[1]}`, parts[2])) {
    return json({ error: "That token isn't one we gave out. Start a new test with GET ?start" }, 400);
  }
  const elapsed = Date.now() - Number(parts[1]);
  if (!(elapsed >= 0 && elapsed <= SPEED_LIMIT_MS)) {
    return json({ error: `Too slow! That took ${(elapsed / 1000).toFixed(1)} seconds. The limit is ${SPEED_LIMIT_MS / 1000}. Start again.` }, 408);
  }
  const answers = Array.isArray(body.answers) ? body.answers : [];
  if (answers.length !== SPEED_COUNT) {
    return json({ error: `Expected ${SPEED_COUNT} answers, got ${answers.length}.` }, 400);
  }
  const questions = speedQuestions(parts[0]);
  const wrong = questions.findIndex((q, i) => Number(answers[i]) !== speedAnswer(q));
  if (wrong >= 0) {
    return json({ error: `Answer #${wrong + 1} is wrong.`, question: questions[wrong], you_said: answers[wrong] }, 422);
  }
  return json({ hired: true, message: `Welcome to the workshop! ${(elapsed / 1000).toFixed(2)} seconds.`, flag: flagFor("elf-speed-test") });
}
