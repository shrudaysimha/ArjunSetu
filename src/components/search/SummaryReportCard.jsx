import { FileText } from "lucide-react";

export function SummaryReportCard({
  summaryReport,
  projectsCount = 0,
  systemicGapsCount = 0,
  challengesCount = 0,
}) {
  if (!summaryReport?.overview) {
    return null;
  }

  return (
    <section className="rounded-lg border border-[#E2E8F0] border-l-4 border-l-[#F59E0B] bg-[#FFFFFF] p-6 shadow-xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[#D97706]" />
          <h2 className="text-sm font-semibold text-[#0F172A]">
            Brief Summary Report
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          <span className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 text-[#0F172A]">
            Repos Analyzed: <strong>{projectsCount}</strong>
          </span>
          <span className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 text-[#92400E]">
            Systemic Gaps: <strong>{systemicGapsCount}</strong>
          </span>
          <span className="rounded-md border border-[#FECDD3] bg-[#FFF1F2] px-2.5 py-1 text-[#BE123C]">
            Documented Challenges: <strong>{challengesCount}</strong>
          </span>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-[#0F172A]">
        {summaryReport.overview}
      </p>

      {summaryReport.top_challenges?.length > 0 && (
        <div className="border-t border-[#E2E8F0] pt-3 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Top Recurring Bottlenecks
          </p>
          <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 text-xs text-[#475569]">
            {summaryReport.top_challenges.map((ch, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F59E0B]" />
                <span>{ch}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
