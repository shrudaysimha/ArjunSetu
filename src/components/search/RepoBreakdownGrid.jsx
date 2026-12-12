import { AlertOctagon, ExternalLink, Star } from "lucide-react";
import { SourceBadge } from "../common/SourceBadge";

const SEVERITY_BADGE = {
  blocker: "bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]",
  incomplete: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]",
  limitation: "bg-[#F1F5F9] text-[#475569] border-[#E2E8F0]",
};

export function RepoBreakdownGrid({ projects = [] }) {
  if (projects.length === 0) {
    return null;
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#0F172A]">
          Per-Repo Problem Diagnostic Cards
        </h2>
        <span className="font-mono text-xs text-[#64748B]">
          {projects.length} repositories inspected
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {projects.map((p) => {
          const stack = p.detected_tech_stack || p.tech_stack || [];
          const highlights = p.problem_highlights || [];
          const sourceUrl =
            p.html_url ||
            p.source_url ||
            p.github_url ||
            p.source_links?.[0]?.url ||
            null;

          return (
            <article
              key={p.project_id || p.id}
              className="flex flex-col justify-between rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-xs space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <SourceBadge sourceType={p.source_type || "github"} />
                      {p.submission_year && (
                        <span className="font-mono text-[11px] text-[#64748B]">
                          {p.submission_year}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-[#0F172A]">
                      {p.title || p.name}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {typeof p.stargazers_count === "number" && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-xs text-[#0F172A]">
                        <Star className="h-3 w-3 text-[#F59E0B] fill-[#F59E0B]" />
                        {p.stargazers_count}
                      </span>
                    )}
                    {sourceUrl && (
                      <a
                        href={sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-0.5 font-mono text-xs font-medium text-[#D97706] hover:border-[#F59E0B]"
                      >
                        Source <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[#475569]">
                  {p.summary || p.description || "No summary available."}
                </p>

                {stack.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[11px] text-[#0F172A]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-[#E2E8F0] pt-3 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <AlertOctagon className="h-3.5 w-3.5 text-[#D97706]" />
                  <span>Problem Highlights</span>
                </div>

                {highlights.length > 0 ? (
                  <div className="space-y-2">
                    {highlights.map((h, idx) => {
                      const badgeCls =
                        SEVERITY_BADGE[h.severity] || SEVERITY_BADGE.limitation;
                      return (
                        <div
                          key={idx}
                          className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 space-y-1"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[#0F172A]">
                              {h.area}
                            </span>
                            <span
                              className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${badgeCls}`}
                            >
                              {h.severity}
                            </span>
                          </div>
                          <p className="text-xs text-[#475569]">{h.issue}</p>
                          {h.evidence_quote && (
                            <p className="border-l-2 border-[#F59E0B] pl-2 font-mono text-[11px] text-[#64748B]">
                              {h.evidence_quote}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs italic text-[#64748B]">
                    No explicit blockers or TODOs documented in this README.
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
