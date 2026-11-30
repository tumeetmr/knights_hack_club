/**
 * The Knights Hack logo (the knight-bot head from /logo-light.png with the gradient visor from
 * /logo.png) as a mascot typing on a laptop. Bobs, blinks, sways its antenna and pulses the visor.
 * All motion is CSS (see .hb-* in globals.css) and stops under reduced motion.
 */
const INK = "#0b0b10";

export function Mascot({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 -20 1183 1380"
      className={`hb-mascot ${className}`}
      role="img"
      aria-label="The Knights Hack knight-bot mascot, coding on a laptop"
    >
      <defs>
        <linearGradient id="hb-visor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8657e8" />
          <stop offset="1" stopColor="#e3626a" />
        </linearGradient>
      </defs>

      <ellipse className="hb-shadow" cx="591" cy="1320" rx="380" ry="30" fill="#0b1f3f" opacity="0.22" />

      <g className="hb-bob">
        {/* antenna */}
        <g className="hb-antenna">
          <path d="M560 170 L580 92 h26 L626 170 Z" fill={INK} />
          <circle cx="593" cy="46" r="46" fill={INK} />
          <circle className="hb-led" cx="593" cy="46" r="18" fill="#ffd166" />
        </g>

        {/* head: side guards, crest and dome */}
        <g fill={INK} stroke={INK} strokeWidth="36" strokeLinejoin="round">
          <path d="M240 370 L110 425 L50 625 L160 765 Z" />
          <path d="M943 370 L1073 425 L1133 625 L1023 765 Z" />
          <path d="M462 225 Q478 166 545 164 h96 Q706 166 722 225 Z" />
        </g>
        <circle cx="591" cy="640" r="465" fill={INK} />

        {/* face plate */}
        <path d="M290 572 L550 492 Q591 480 635 492 L890 572 L948 745 Q962 800 900 840 H284 Q220 800 234 745 Z" fill="#fff" />
        <g className="hb-eyes" fill={INK}>
          <ellipse cx="410" cy="647" rx="67" ry="94" />
          <ellipse cx="772" cy="647" rx="67" ry="94" />
        </g>
        <circle cx="432" cy="610" r="16" fill="#fff" />
        <circle cx="794" cy="610" r="16" fill="#fff" />

        {/* visor */}
        <path
          d="M300 362 L550 284 Q591 272 635 284 L882 362 Q928 380 928 430 V532 Q925 572 885 568 L635 490 Q591 478 550 490 L300 570 Q255 572 255 532 V430 Q258 380 300 362 Z"
          fill="url(#hb-visor)"
        />
        <g className="hb-slits" fill="#fff">
          <ellipse cx="306" cy="462" rx="20" ry="72" />
          <ellipse cx="449" cy="414" rx="20" ry="72" />
          <ellipse cx="591" cy="380" rx="20" ry="74" />
          <ellipse cx="733" cy="414" rx="20" ry="72" />
          <ellipse cx="876" cy="462" rx="20" ry="72" />
        </g>

        {/* laptop, screen facing us */}
        <path d="M330 900 H852 Q880 900 876 928 L846 1150 H336 L306 928 Q302 900 330 900 Z" fill="#e8eef6" stroke={INK} strokeWidth="22" strokeLinejoin="round" />
        <g className="hb-code">
          <rect x="390" y="960" width="120" height="26" rx="13" fill="#8657e8" />
          <rect x="530" y="960" width="200" height="26" rx="13" fill="#2f78d4" />
          <rect x="420" y="1020" width="250" height="26" rx="13" fill="#2f78d4" />
          <rect x="380" y="1080" width="170" height="26" rx="13" fill="#e3626a" />
        </g>
        <rect className="hb-caret" x="570" y="1078" width="14" height="30" rx="4" fill={INK} />
        <rect x="230" y="1140" width="722" height="44" rx="22" fill={INK} />

        {/* hands on the keyboard */}
        <circle className="hb-type" cx="300" cy="1150" r="58" fill="#fff" stroke={INK} strokeWidth="22" />
        <circle className="hb-type hb-type-2" cx="882" cy="1150" r="58" fill="#fff" stroke={INK} strokeWidth="22" />
      </g>
    </svg>
  );
}
