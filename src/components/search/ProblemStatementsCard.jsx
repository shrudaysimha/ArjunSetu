import { useState } from "react";
import { Check, Copy, Lightbulb } from "lucide-react";

const DIFFICULTY_STYLES = {
  Beginner: "bg-[#ECFDF5] text-[#047857]",
  Intermediate: "bg-[#FEF3C7] text-[#B45309]",
  Advanced: "bg-[#FFF1F2] text-[#BE123C]",
};

export function ProblemStatementsCard({ problemStatements = [] }) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  if (!problemStatements || problemStatements.length === 0) {
    return null;
  }

  const handleCopy = async (ps, idx) => {
    const pitchText = [
      `Problem Statement: ${ps.title}`,
      `Difficulty: ${ps.difficulty} | Target Users: ${ps.target_users}`,
      `What Existing Repos Miss: ${ps.what_repos_miss}`,
      `What to Build Instead: ${ps.proposed_direction}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(pitchText);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      // Clipboard API fallback
    }
  };

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-[#D97706]" />
          <h2 className="text-sm font-semibold text-[#0F172A]">
            Hackathon Problem Statements &amp; Ideation
          </h2>
        </div>
        <span className="font-mono text-xs text-[#64748B]">
          {problemStatements.length} gap-derived opportunities
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {problemStatements.map((ps, idx) => {
          const isCopied = copiedIndex === idx;
          const diffClass =
            DIFFICULTY_STYLES[ps.difficulty] || DIFFICULTY_STYLES.Intermediate;

          return (
            <article
              key={`${ps.title}-${idx}`}
              className="flex flex-col justify-between rounded-lg border border-[#E2E8F0] border-t-4 border-t-[#F59E0B] bg-[#FFFFFF] p-5 shadow-xs space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold leading-snug text-[#0F172A]">
                    {ps.title}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium ${diffClass}`}
                  >
                    {ps.difficulty}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] p-2.5">
                    <p className="font-semibold text-[#92400E]">
                      What Existing Repos Miss
                    </p>
                    <p className="mt-1 text-[#78350F]">{ps.what_repos_miss}</p>
                  </div>

                  <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-2.5">
                    <p className="font-semibold text-[#0F172A]">
                      What to Build Instead
                    </p>
                    <p className="mt-1 text-[#475569]">
                      {ps.proposed_direction}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[#E2E8F0] pt-3">
                <span className="truncate text-[11px] text-[#64748B]">
                  Users: <strong className="text-[#0F172A]">{ps.target_users}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(ps, idx)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1 text-[11px] font-medium text-[#0F172A] transition hover:border-[#F59E0B] hover:bg-[#FFFBEB]"
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3 w-3 text-[#047857]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 text-[#D97706]" />
                      Use for Pitch
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
