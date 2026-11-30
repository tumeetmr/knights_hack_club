"use client";

import { useSyncExternalStore } from "react";

const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
};
const nowSeconds = () => Math.floor(Date.now() / 1000);
const serverSeconds = () => null;

const pad = (n: number) => String(n).padStart(2, "0");

function split(seconds: number) {
  const s = Math.max(0, seconds);
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
}

/** Live countdown: to the start, then to the submission deadline, then the showcase and the end. */
export function MissionClock({ start, deadline, end }: { start: string; deadline: string; end: string }) {
  const now = useSyncExternalStore(subscribe, nowSeconds, serverSeconds);
  const t = (iso: string) => Math.floor(new Date(iso).getTime() / 1000);

  let label = "Kicks off in";
  let units: [string, number][] | null = null;
  let note: string | null = null;

  if (now === null) {
    units = null;
  } else if (now < t(start)) {
    const [d, h, m, s] = split(t(start) - now);
    // Hide "00 days" on the day itself.
    units = d > 0 ? [["days", d], ["hours", h], ["min", m], ["sec", s]] : [["hours", h], ["min", m], ["sec", s]];
  } else if (now < t(deadline)) {
    label = "Submissions close in";
    const [, h, m, s] = split(t(deadline) - now);
    units = [["hours", h], ["min", m], ["sec", s]];
  } else if (now < t(end)) {
    label = "Submissions closed";
    note = "Judging and pizza in the Wellness Lounge";
  } else {
    label = "That's a wrap";
    note = "Thanks for building with us. See you next term!";
  }

  // The visible digits tick every second, so screen readers get one static summary instead.
  const spoken = units
    ? `${label} ${units.map(([u, v]) => `${v} ${u}`).join(", ")}`
    : note ?? label;

  return (
    <div className="rounded-3xl bg-white/95 p-5 text-ink shadow-lg shadow-ink/20 ring-1 ring-white sm:p-7">
      <p className="text-center font-mono text-sm font-semibold uppercase tracking-wider text-knight-600 sm:text-base">{label}</p>
      {note ? (
        <p className="mt-3 text-center text-2xl font-bold sm:text-3xl tracking-tight">{note}</p>
      ) : (
        <>
          <p className="sr-only">{spoken}</p>
          <div className="mt-4 flex justify-center gap-2 sm:gap-3" aria-hidden>
            {(units ?? [["hours", -1], ["min", -1], ["sec", -1]]).map(([unit, value]) => (
              <div key={unit} className="min-w-0 flex-1 rounded-2xl bg-knight-50 px-2 py-3 text-center sm:px-3 sm:py-4">
                <span className="headline block text-[clamp(2.5rem,9vw,4.5rem)] leading-none text-knight-600 tabular-nums">{value < 0 ? "--" : pad(value)}</span>
                <span className="mt-2 block text-xs font-semibold sm:text-sm uppercase tracking-wider text-ink/50">{unit}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
