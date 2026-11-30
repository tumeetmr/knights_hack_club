import { requireAdmin } from "@/lib/ctf/session";
import { ChristmasPackForm } from "../_components/christmas-pack-form";
import { ImportForm } from "../_components/import-form";
import { AdminShell, PageHeader } from "../_components/shell";
import { card } from "../_components/styles";

export default async function ImportPage() {
  await requireAdmin();
  return (
    <AdminShell>
      <PageHeader
        back={{ href: "/ctf/admin/challenges", label: "Challenges" }}
        title="Import challenges"
        description={
          <>
            Paste a JSON list to add many at once, or restore a file from Export. Only <span className="font-mono">title</span> is
            required. Missing flags are generated, points default to 100, and challenges stay drafts unless{" "}
            <span className="font-mono">&quot;published&quot;: true</span>.
          </>
        }
      />
      <section className={`${card} max-w-3xl`}>
        <h2 className="text-lg font-bold">🎄 Christmas CTF pack</h2>
        <p className="mt-1 mb-4 text-sm text-ink/65">
          35 challenges, 7 each in Web, Crypto, Reverse, Coding and Forensics, easiest first. Already added the pack? Click again to add any new challenges; existing ones aren't touched. Everything works in a browser. Flags
          are generated on the server from <span className="font-mono">CTF_FLAG_SECRET</span> (or{" "}
          <span className="font-mono">SESSION_SECRET</span>), so they never appear in the public repo. Don&apos;t change that
          secret during the contest, or every flag changes. They&apos;re marked as event challenges, so they appear only during
          the event you schedule in Settings, then join the main CTF.
        </p>
        <ChristmasPackForm />
      </section>
      <section className={`${card} max-w-3xl`}>
        <ImportForm />
      </section>
    </AdminShell>
  );
}
