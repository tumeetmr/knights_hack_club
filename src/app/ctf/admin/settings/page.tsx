import { archiveEventAction } from "@/lib/ctf/actions";
import { contestStatus, hasEvent, toLocalInput } from "@/lib/ctf/contest";
import { getContest, listChallengesWithSolves } from "@/lib/ctf/queries";
import { requireAdmin } from "@/lib/ctf/session";
import { ConfirmButton } from "../_components/confirm-button";
import { ContestForm } from "../_components/contest-form";
import { AdminShell, PageHeader } from "../_components/shell";
import { describeStatus } from "../_components/status";
import { btnGhost, card } from "../_components/styles";

export default async function SettingsPage() {
  await requireAdmin();
  const [contest, list] = await Promise.all([getContest(), listChallengesWithSolves()]);
  const info = describeStatus(contest);
  const eventCount = list.filter((c) => c.event).length;
  const eventOver = hasEvent(contest) && contestStatus(contest) === "ended";

  return (
    <AdminShell>
      <PageHeader title="Settings" description="The CTF name, and the scheduled event." />

      <section className={`${card} max-w-3xl`}>
        <p className="mb-6 flex flex-wrap items-center gap-3 rounded-xl bg-mist px-4 py-3 text-sm">
          <span className={`rounded-full px-2.5 py-0.5 font-mono text-[0.6875rem] font-bold uppercase tracking-wider ring-1 ${info.badge}`}>
            {info.label}
          </span>
          <span className="text-ink/70">{info.text}</span>
        </p>

        <div className="mb-6 rounded-xl px-4 py-3 text-sm ring-1 ring-ink/10">
          <p className="font-bold">How events work</p>
          <ol className="mt-1 list-decimal space-y-1 pl-5 text-ink/70">
            <li>Mark the event&apos;s challenges as <b>Event challenge</b> ({eventCount} marked now) and publish them.</li>
            <li>Set a start and an end below. Until the end, the regular challenges are hidden. Before the start, players see a countdown.</li>
            <li>During the event, only event challenges show, and the leaderboard has its own event tab (ties go to whoever finished first).</li>
            <li>When it ends, everything comes back. Event points also count on the all-time leaderboard.</li>
          </ol>
        </div>

        <ContestForm
          // Remount when saved elsewhere so the fields show the stored values.
          key={`${contest.title}|${contest.startAt?.getTime()}|${contest.endAt?.getTime()}|${contest.paused}`}
          title={contest.title}
          start={toLocalInput(contest.startAt)}
          end={toLocalInput(contest.endAt)}
          paused={contest.paused}
        />
      </section>

      {eventOver && (
        <section className={`${card} max-w-3xl`}>
          <h2 className="text-lg font-bold">Done with this event?</h2>
          <p className="mt-1 text-sm text-ink/65">
            Archiving moves its {eventCount} challenge{eventCount === 1 ? "" : "s"} into the main CTF for good and clears the dates, ready
            for the next event. The event&apos;s own leaderboard tab goes away (all-time scores stay), so announce the winners first.
          </p>
          <form action={archiveEventAction} className="mt-4">
            <ConfirmButton
              message="Archive the event? Its leaderboard tab will disappear. All-time scores are kept."
              className={btnGhost}
            >
              Archive the event
            </ConfirmButton>
          </form>
        </section>
      )}
    </AdminShell>
  );
}
