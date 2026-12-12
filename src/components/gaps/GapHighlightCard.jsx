import { AlertCircle, ExternalLink, Wrench } from "lucide-react";

export function GapHighlightCard({
  gapAnalysis,
  projects = [],
  developerChallenges = [],
}) {
  const matrix = gapAnalysis?.matrix || [];
  const systemicGaps = gapAnalysis?.systemicGaps || [];
  const totalEvaluated = gapAnalysis?.totalEvaluatedOptions ?? 0;

  const partialGaps = matrix.filter(
    (row) => !row.isSystemicGap && row.checkedCount > 0 && row.checkedCount < projects.length,
  );

  const unfinishedNotes = projects.filter(
    (p) => p.needs_development && p.needs_development.trim().length > 0,
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Card 1: Areas That Need to Be Developed (Gaps) */}
      <section className="overflow-hidden rounded-lg border border-slate-200 border-l-4 border-l-amber-500 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#FFFBEB] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-[#D97706]" />
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Areas That Need to Be Developed (Gaps)
            </h2>
          </div>
          <span className="font-mono text-xs font-medium text-[#B45309]">
            {systemicGaps.length} of {totalEvaluated} uncovered
          </span>
        </div>

        <div className="p-5 space-y-4">
          {systemicGaps.length > 0 ? (
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                Systemic Gaps (0 repositories cover these)
              </p>
              <div className="flex flex-wrap gap-2">
                {systemicGaps.map((gap) => (
                  <span
                    key={gap}
                    className="inline-flex items-center rounded-full border border-[#FDE68A] bg-[#FEF3C7] px-3 py-1 text-xs font-medium text-[#92400E]"
                  >
                    {gap}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#64748B]">
              No explicit systemic gaps (`unchecked &gt; 0` with `0 checked`) were flagged for this query.
            </p>
          )}

          {partialGaps.length > 0 && (
            <div className="border-t border-slate-200 pt-3 space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                Partially Covered Areas
              </p>
              <div className="flex flex-wrap gap-2">
                {partialGaps.map((row) => (
                  <span
                    key={row.option_id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#475569]"
                  >
                    <span>{row.option_name}</span>
                    <span className="font-mono text-[11px] text-[#64748B]">
                      {row.checkedCount}/{projects.length}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {unfinishedNotes.length > 0 && (
            <div className="border-t border-slate-200 pt-3 space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                Unfinished Scope From READMEs
              </p>
              <ul className="space-y-1.5 text-xs text-[#475569]">
                {unfinishedNotes.map((p) => (
                  <li key={p.project_id || p.id}>
                    <span className="font-semibold text-[#0F172A]">
                      {p.title}:
                    </span>{" "}
                    {p.needs_development}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* Card 2: Problems Developers Faced */}
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-[#F8FAFC] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 shrink-0 text-[#475569]" />
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Problems Developers Faced
            </h2>
          </div>
          <span className="font-mono text-xs text-[#64748B]">
            {developerChallenges.length} repo(s) documented blockers
          </span>
        </div>

        <div className="p-5">
          {developerChallenges.length > 0 ? (
            <div className="space-y-4">
              {developerChallenges.map((item) => (
                <div
                  key={item.project_id}
                  className="border-b border-slate-100 pb-3 last:border-b-0 last:pb-0 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0F172A]">
                      {item.project_title}
                    </span>
                    {item.github_url && (
                      <a
                        href={item.github_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-[#D97706] hover:underline"
                      >
                        GitHub <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-[#475569]">
                    {item.challenges.map((ch, idx) => (
                      <li key={idx}>{ch}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#64748B]">
              None of the matched GitHub READMEs explicitly documented bugs,
              TODOs, or blockers.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
