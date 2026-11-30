"use client";

import { useActionState } from "react";
import { addChristmasPackAction } from "@/lib/ctf/actions";
import type { FormState } from "@/lib/form";
import { FormMessage } from "@/components/form-ui";
import { btnPrimary } from "./styles";

/** One click to add the 25 Christmas challenges, with flags made on the server. */
export function ChristmasPackForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(addChristmasPackAction, {});
  return (
    <form action={action} className="grid gap-4">
      <label className="flex items-center gap-3 text-sm font-bold">
        <input type="checkbox" name="publish" className="size-5 accent-knight-600" />
        Publish them right away (otherwise they&apos;re added as drafts)
      </label>
      <FormMessage state={state} />
      <button type="submit" disabled={pending} className={`${btnPrimary} sm:justify-self-start`}>
        {pending ? "Adding…" : "🎄 Add the Christmas pack"}
      </button>
    </form>
  );
}
