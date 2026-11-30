/** Hidden until focused with Tab, so keyboard and screen reader users can jump past the header. Target needs id="main". */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only z-[60] rounded-full bg-white px-5 py-3 font-bold text-ink shadow-lg focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
    >
      Skip to content
    </a>
  );
}
