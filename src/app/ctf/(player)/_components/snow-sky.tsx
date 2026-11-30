import type { CSSProperties } from "react";

// Fixed positions (not random) so the server and browser render the same thing.
const flakes = [
  { left: "6%", size: "0.9rem", t: "13s", d: "-2s", drift: "20px", o: 0.7 },
  { left: "14%", size: "0.6rem", t: "10s", d: "-7s", drift: "-15px", o: 0.5 },
  { left: "27%", size: "1.1rem", t: "15s", d: "-4s", drift: "30px", o: 0.6 },
  { left: "38%", size: "0.7rem", t: "11s", d: "-9s", drift: "-25px", o: 0.45 },
  { left: "52%", size: "0.8rem", t: "14s", d: "-1s", drift: "18px", o: 0.55 },
  { left: "63%", size: "1.2rem", t: "16s", d: "-11s", drift: "-30px", o: 0.65 },
  { left: "74%", size: "0.6rem", t: "9s", d: "-5s", drift: "22px", o: 0.5 },
  { left: "85%", size: "1rem", t: "12s", d: "-8s", drift: "-18px", o: 0.7 },
  { left: "93%", size: "0.7rem", t: "13s", d: "-3s", drift: "15px", o: 0.5 },
];

const lights = ["#ef4444", "#facc15", "#22c55e", "#60a5fa"];

/** Christmas dressing for the dark hero panels: a green glow, falling snow and a string of lights. */
export function SnowSky() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="glow glow-green absolute -bottom-40 -left-24 size-[300px] sm:size-[460px]" />
      {flakes.map((f, i) => (
        <span
          key={i}
          className={`snowflake ${i % 2 ? "hidden sm:block" : ""}`}
          style={{ left: f.left, fontSize: f.size, opacity: f.o, "--t": f.t, "--d": f.d, "--drift": f.drift } as CSSProperties}
        >
          ❄
        </span>
      ))}
      <div className="absolute inset-x-6 bottom-3 flex justify-between sm:inset-x-10">
        {Array.from({ length: 12 }, (_, i) => (
          <span
            key={i}
            className={`size-2.5 rounded-full shadow-[0_0_12px_2px_currentColor] sm:size-3 ${i > 7 ? "hidden sm:block" : ""}`}
            style={{ color: lights[i % lights.length], background: "currentColor", marginTop: i % 2 ? 6 : 0, opacity: 0.85 }}
          />
        ))}
      </div>
    </div>
  );
}
