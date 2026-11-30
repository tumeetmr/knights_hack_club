import { NextResponse } from "next/server";

// Pure-CSS snow: two layers of dots drift down. Off for people who ask for less motion.
const css = `body{font-family:system-ui,sans-serif;background:radial-gradient(50rem 30rem at 85% -10%,#7f1d1d99,transparent 60%),radial-gradient(40rem 30rem at -10% 110%,#14532d,transparent 60%),#0a1410;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0;padding:24px 16px;box-sizing:border-box;text-align:center;line-height:1.5;overflow-x:hidden}body::before{content:"";position:fixed;left:0;right:0;top:-200px;bottom:0;pointer-events:none;background-image:radial-gradient(2px 2px at 20px 30px,#fff,transparent),radial-gradient(3px 3px at 120px 90px,#ffffffcc,transparent),radial-gradient(2px 2px at 170px 160px,#fff,transparent),radial-gradient(2px 2px at 60px 140px,#ffffffaa,transparent);background-size:200px 200px;opacity:.45;animation:snow 14s linear infinite}@keyframes snow{to{transform:translateY(200px)}}@media (prefers-reduced-motion:reduce){body::before{animation:none}}main{position:relative;max-width:600px;width:100%}h1{font-size:2rem;margin:.2em 0}.muted{color:#ffffffa6;font-size:.9rem}code{background:#ffffff1f;padding:2px 8px;border-radius:8px;word-break:break-all}a{color:#fde68a}a.btn,button{display:inline-block;font:inherit;font-weight:700;border:0;border-radius:999px;background:#dc2626;color:#fff;padding:14px 28px;min-height:48px;margin:6px 4px 0;text-decoration:none;box-sizing:border-box;cursor:pointer}button:disabled{background:#ffffff26;color:#ffffff80;cursor:not-allowed}a.ghost{background:#ffffff1f;color:#fff}input{font:inherit;font-size:16px;border:0;border-radius:999px;padding:14px 20px;min-height:48px;width:100%;box-sizing:border-box;text-align:center;margin-top:8px}.card{background:#ffffff12;border:1px solid #ffffff1f;border-radius:20px;padding:16px;margin-top:16px;text-align:left}pre{margin:0;white-space:pre-wrap;word-break:break-word;font-size:.85rem;text-align:left}.bad{color:#fca5a5}.good{color:#86efac}`;

/** A small standalone Christmas page for the CTF lab: pine green, Santa red, and a little snow. */
export function xmasPage(title: string, body: string, init: ResponseInit = {}) {
  return new NextResponse(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><style>${css}</style></head><body><main>${body}</main></body></html>`,
    {
      ...init,
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...init.headers },
    },
  );
}

/**
 * A standalone page with its own look, for web challenges that pretend to be a real website.
 * `head` is extra markup for <head> (fonts, favicons); `css` is the whole stylesheet for that site.
 */
export function sitePage(opts: { title: string; css: string; body: string; head?: string; bodyClass?: string }, init: ResponseInit = {}) {
  return new NextResponse(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${opts.title}</title>${opts.head ?? ""}<style>${opts.css}</style></head><body${opts.bodyClass ? ` class="${opts.bodyClass}"` : ""}>${opts.body}</body></html>`,
    {
      ...init,
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...init.headers },
    },
  );
}

/** An emoji favicon, so each fake site gets its own tab icon. */
export const emojiIcon = (emoji: string) =>
  `<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>${emoji}</text></svg>">`;

export const json = (data: unknown, status = 200, headers: HeadersInit = {}) =>
  new NextResponse(JSON.stringify(data, null, 2), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", ...headers },
  });

export const plain = (text: string, headers: HeadersInit = {}) =>
  new NextResponse(text, {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", ...headers },
  });

export { clean, flagBlock } from "./lab-page";

/** A value written into an inline <script>, safe from breaking out of the tag. */
export const js = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");
