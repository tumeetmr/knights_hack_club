import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Headline, icons, panel } from "@/components/ui";
import { events } from "@/lib/events";
import { DISCORD_URL, HACKER_PACKAGE_URL } from "@/lib/links";
import { Mascot } from "./mascot";
import { MissionClock } from "./mission-clock";

const title = "Final Hackathon | Knights Hack Club";
const description =
  "Build something that makes student life better. Submit a demo video by 8:00 PM, then the top 3 demo live for prizes. Free food, beginners welcome.";
export const metadata: Metadata = { title, description, openGraph: { title, description } };

const SUBMIT_URL = "https://forms.cloud.microsoft/r/E2YE6HXdUT";

const event = events.find((e) => e.path === "/hackathon");
const agenda = event?.agenda ?? [];
const START = event?.start ?? "2026-11-30T08:00:00-05:00";
const END = event?.end ?? "2026-11-30T21:30:00-05:00";
const SUBMIT_BY = "2026-11-30T20:00:00-05:00";

const facts = [
  { label: "Where", value: "M215 → Wellness Lounge" },
  { label: "Due", value: "8:00 PM sharp" },
  { label: "Teams", value: "Solo or 2" },
  { label: "Food", value: "Coffee, lunch, pizza" },
];

const steps = [
  { title: "Pick a problem", body: "Something real at Niagara College." },
  { title: "Build it", body: "Any tool. AI is welcome." },
  { title: "Record a demo", body: "A video under 2 minutes." },
];

const prizes = [
  { award: "Best Overall", prize: "Lexar 128GB flash drives", note: "Team" },
  { award: "Best Solo Hacker", prize: "JBL Go 4 speaker", note: "Solo" },
  { award: "CTF winner", prize: "Arduino UNO R3 board", note: "3:00 PM" },
  { award: "Kahoot winner", prize: "$15 Starbucks card", note: "12:00 PM" },
];

const criteria = [
  ["Impact on student life", 25],
  ["Creativity", 20],
  ["Working demo", 20],
  ["Effort and learning", 15],
  ["Design and usability", 10],
  ["Presentation", 10],
] as const;

const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const kicker = "font-mono text-xs font-medium uppercase tracking-wider";

function SubmitButton({ className = "" }: { className?: string }) {
  return (
    <a
      href={SUBMIT_URL}
      target="_blank"
      rel="noreferrer"
      className={`hb-pop inline-flex items-center gap-2 rounded-full bg-[#ffd166] px-6 py-3.5 font-bold text-ink shadow-[0_4px_0_#0b1f3f] transition hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none ${className}`}
    >
      Submit your project <span aria-hidden>↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export default function HackathonPage() {
  return (
    <>
      <SiteHeader base="/" />
      <Reveal />

      <main id="top" className="flex flex-1 flex-col gap-3 p-3 sm:gap-4 sm:p-4">
        {/* Hero */}
        <section className={`${panel} bg-knight-gradient text-white`} aria-labelledby="hero-title">
          <div className="bg-grid absolute inset-0" aria-hidden />
          <span className="hb-spark hidden left-[8%] top-[22%] sm:block" style={d(0)} aria-hidden>✦</span>
          <span className="hb-spark hidden right-[4%] top-[48%] lg:block" style={d(900)} aria-hidden>✦</span>
          <span className="hb-spark hidden bottom-[16%] left-[46%] lg:block" style={d(1800)} aria-hidden>✦</span>

          <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 pb-10 pt-28 sm:px-8 sm:pb-14 sm:pt-32 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="rise inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold ring-1 ring-white/25">
                <span className="hb-dot" aria-hidden /> Mon, Nov 30 · Niagara College
              </p>
              <div className="rise mt-6 max-w-2xl" style={d(400)}>
                <p className="font-mono text-sm font-medium uppercase tracking-wider text-[#ffd166] sm:text-base">This year&apos;s theme</p>
                <h1 id="hero-title" className="headline mt-3 text-[clamp(2.5rem,7vw,5rem)] leading-[1.02]">
                  Build something that makes <span className="text-[#ffd166]">student life better.</span>
                </h1>
              </div>
              <div className="rise mt-7 flex flex-wrap gap-3" style={d(500)}>
                <SubmitButton />
                <a
                  href="#schedule"
                  className="inline-flex items-center rounded-full border-2 border-white/40 px-6 py-3 font-semibold transition hover:border-white hover:bg-white hover:text-ink"
                >
                  Schedule
                </a>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-lg">
              <div className="hb-bubble" aria-hidden>
                Huss Huss Huss!
              </div>
              <Mascot className="mx-auto w-2/3 sm:w-3/5" />
              <div className="mt-4">
                <MissionClock start={START} deadline={SUBMIT_BY} end={END} />
              </div>
            </div>
          </div>
        </section>

        {/* Quick facts */}
        <dl className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {facts.map((f, i) => (
            <div key={f.label} data-reveal="up" style={d(i * 60)} className="hb-card rounded-3xl bg-mist p-5 ring-1 ring-ink/5">
              <dt className={`${kicker} text-ink/55`}>{f.label}</dt>
              <dd className="mt-2 text-lg font-bold tracking-tight sm:text-xl">{f.value}</dd>
            </div>
          ))}
        </dl>

        {/* How it works */}
        <section className={`${panel} bg-paper ring-1 ring-ink/10`} aria-labelledby="how-title">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
            <p className={`${kicker} text-knight-600`}>How it works</p>
            <Headline id="how-title" lines={["Three steps"]} className="mt-2 text-[clamp(2.25rem,6vw,4rem)]" />
            <ol className="mt-10 grid gap-4 sm:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.title} data-reveal="up" style={d(i * 90)} className="hb-card relative rounded-3xl bg-knight-50 p-6">
                  <span className="absolute right-5 top-4 headline text-5xl text-knight-600/20" aria-hidden>{i + 1}</span>
                  <h3 className="pr-10 text-xl font-bold tracking-tight">{s.title}</h3>
                  <p className="mt-1 text-ink/65">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Schedule */}
        <section id="schedule" className={`${panel} bg-ink text-white`} aria-labelledby="schedule-title">
          <div className="bg-grid absolute inset-0" aria-hidden />
          <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[20rem_1fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className={`${kicker} text-knight-300`}>Schedule</p>
              <Headline id="schedule-title" lines={["The day"]} className="mt-2 text-[clamp(2.25rem,6vw,4rem)]" />
              <p className="mt-3 text-white/65">Drop in around your classes. Only 8:00 PM is fixed.</p>
            </div>
            <ol className="grid gap-2">
              {agenda.map((item, i) => {
                const key = !item.body;
                return (
                  <li
                    key={`${item.time}-${item.title}`}
                    data-reveal="up"
                    style={d(i * 40)}
                    className={`flex items-center gap-4 rounded-2xl px-4 py-3 sm:px-5 ${
                      key ? "bg-[#ffd166] text-ink" : "bg-white/5 ring-1 ring-white/10 transition hover:bg-white/10"
                    }`}
                  >
                    <span className={`w-[4.5rem] shrink-0 font-mono sm:w-20 text-sm font-semibold ${key ? "" : "text-knight-300"}`}>
                      {item.time}
                    </span>
                    <span className="flex flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                      <span className="font-semibold">{item.title}</span>
                      {item.body && <span className="text-sm text-white/50">{item.body}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* Prizes */}
        <section className={`${panel} bg-mist`} aria-labelledby="prizes-title">
          <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
            <p className={`${kicker} text-knight-600`}>Prizes</p>
            <Headline id="prizes-title" lines={["Win some loot"]} className="mt-2 text-[clamp(2.25rem,6vw,4rem)]" />
            <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {prizes.map((p, i) => (
                <li key={p.award} data-reveal="up" style={d(i * 80)} className="hb-card flex flex-col rounded-3xl bg-paper p-4 ring-1 ring-ink/10 sm:p-6">
                  <span className="self-start whitespace-nowrap rounded-full bg-ink/5 px-2.5 py-1 text-xs font-semibold text-ink/60">{p.note}</span>
                  <h3 className="mt-3 text-lg font-bold leading-tight tracking-tight sm:mt-4 sm:text-xl">{p.award}</h3>
                  <p className="mt-1 text-sm text-ink/65 sm:text-base">{p.prize}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-ink/55">Side competitions are open to everyone. A project can win one main award.</p>
          </div>
        </section>

        {/* Submit + judging */}
        <section id="submit" className={`${panel} bg-grid-blue text-white`} aria-labelledby="submit-title">
          <div className="relative mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className={`${kicker} text-white/70`}>Submit by 8:00 PM</p>
              <Headline id="submit-title" lines={["Send your", "demo video"]} className="mt-2 text-[clamp(2.25rem,6vw,4rem)]" />
              <ul className="mt-6 grid gap-2 text-white/90">
                {["Under 2 minutes", "Who it's for and what it fixes", "Show the main feature working", "Resubmit anytime, the latest counts"].map(
                  (t) => (
                    <li key={t} className="flex items-center gap-3">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-xs font-bold text-knight-600" aria-hidden>✓</span>
                      {t}
                    </li>
                  ),
                )}
              </ul>
              <SubmitButton className="mt-8" />
            </div>

            <div className="rounded-3xl bg-white p-6 text-ink sm:p-8" data-reveal="up">
              <p className={`${kicker} text-knight-600`}>Judging</p>
              <ol className="mt-3 grid gap-2 text-sm font-semibold sm:grid-cols-3">
                {["Judges watch every video", "Top 3 finalists", "3-min live demo"].map((step, i) => (
                  <li key={step} className={`flex items-center gap-2 rounded-2xl px-3 py-2 ${i === 2 ? "bg-[#ffd166]" : "bg-knight-50"}`}>
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-ink text-[0.6875rem] text-white" aria-hidden>{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
              <ul className="mt-6 grid gap-3">
                {criteria.map(([name, pts], i) => (
                  <li key={name}>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{name}</span>
                      <span className="font-mono text-ink/55">{pts}</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-ink/5">
                      <div className="hb-bar h-full rounded-full bg-knight-500" style={{ width: `${pts * 4}%`, ...d(i * 80) }} />
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm text-ink/55">Scored out of 100. Beginners can win.</p>
            </div>
          </div>
        </section>

        {/* Help */}
        <section className={`${panel} bg-paper ring-1 ring-ink/10`} aria-labelledby="help-title">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-10 sm:flex-row sm:items-center sm:px-8">
            <div>
              <h2 id="help-title" className="text-2xl font-bold tracking-tight sm:text-3xl">Stuck? Ask us.</h2>
              <p className="mt-1 text-ink/65">
                Mentors are in M215 all day. Joining late is fine. Starter resources are in the Hacker Package.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={HACKER_PACKAGE_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border-2 border-ink px-6 py-3 font-semibold transition hover:bg-ink hover:text-white"
              >
                Hacker Package <span aria-hidden>↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a
                href={DISCORD_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-white transition hover:bg-knight-600 [&_svg]:size-5"
              >
                {icons.discord} Join the Discord
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
