import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site-header";
import { SkipLink } from "@/components/skip-link";

/** Student sign-in, sign-up and profile. One account covers the CTF, the Pixel Wall and anything added later. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SkipLink />
      <SiteHeader base="/" />
      <main id="main" tabIndex={-1} className="flex outline-none flex-1 flex-col gap-3 p-3 sm:gap-4 sm:p-4">{children}</main>
    </>
  );
}
