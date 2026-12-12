import { useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, X } from "lucide-react";
import { Badge } from "../common/Badge";
import { SourceBadge } from "../common/SourceBadge";

export function ComparisonMatrix({ projects = [], gapAnalysis }) {
  const matrix = gapAnalysis?.matrix || [];
  const [activePopover, setActivePopover] = useState(null);

  if (projects.length === 0) {
    return null;
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-xs">
      <table className="w-full min-w-[680px] border-collapse text-left text-sm">
        <thead className="border-b border-slate-200 bg-[#F1F5F9]">
          <tr>
            <th className="sticky left-0 z-20 min-w-[220px] border-r border-slate-200 bg-[#F1F5F9] px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#475569]">
              Checklist Option
            </th>
            {projects.map((p) => {
              const sourceUrl =
                p.html_url ||
                p.source_url ||
                p.github_url ||
                p.source_links?.[0]?.url ||
                null;

              return (
                <th key={p.project_id} className="min-w-[210px] px-5 py-4 align-top">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <SourceBadge sourceType={p.source_type || "github"} />
                      {p.submission_year && (
                        <span className="font-mono text-[11px] font-normal text-[#64748B]">
                          {p.submission_year}
                        </span>
                      )}
                    </div>
                    <Link
                      to={`/projects/${p.project_id}`}
                      className="rounded text-sm font-semibold text-[#0F172A] hover:text-[#D97706] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]/50"
                    >
                      {p.title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-normal text-[#64748B]">
                      {typeof p.stargazers_count === "number" && (
                        <span className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[#0F172A]">
                          ★ {p.stargazers_count}
                        </span>
                      )}
                      {typeof p.similarity === "number" && (
                        <span className="rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[#0F172A]">
                          {Math.round(p.similarity * 100)}% match
                        </span>
                      )}
                      {sourceUrl && (
                        <a
                          href={sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded text-[#D97706] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B]/50"
                        >
                          Source <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-200">
          {matrix.map((row) => (
            <tr key={row.option_id} className="group hover:bg-[#F8FAFC]">
              <td className="sticky left-0 z-10 border-r border-slate-200 bg-white px-5 py-4 font-medium text-[#0F172A] group-hover:bg-[#F8FAFC]">
                <div className="flex items-center gap-2">
                  <span>{row.option_name}</span>
                  {row.isSystemicGap && (
                    <span className="rounded bg-[#FEF3C7] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-[#D97706]">
                      gap
                    </span>
                  )}
                </div>
              </td>

              {projects.map((p) => {
                const cell = row.projectBreakdown?.[p.project_id] || {
                  status: "not_stated",
                  evidence: "No explicit documentation available.",
                };
                const cellKey = `${row.option_id}:${p.project_id}`;
                const isOpen = activePopover === cellKey;

                return (
                  <td
                    key={p.project_id}
                    title={cell.evidence}
                    className="relative px-5 py-4 align-middle"
                  >
                    <Badge
                      status={cell.status}
                      active={isOpen}
                      onClick={() =>
                        setActivePopover(isOpen ? null : cellKey)
                      }
                    />

                    {isOpen && (
                      <div
                        role="dialog"
                        aria-label="Evidence quote"
                        className="absolute left-4 top-14 z-30 w-72 rounded-lg border border-slate-200 bg-white p-3.5 shadow-lg"
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                            README Evidence
                          </span>
                          <button
                            type="button"
                            onClick={() => setActivePopover(null)}
                            className="rounded p-0.5 text-[#64748B] hover:bg-slate-100 hover:text-[#0F172A]"
                            aria-label="Close popover"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="border-l-2 border-[#F59E0B] pl-2.5 font-mono text-xs leading-relaxed text-[#0F172A]">
                          {cell.evidence || "No explicit documentation available."}
                        </p>
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}

          {/* Primary Problem / Blocker Row */}
          <tr className="bg-[#FFFBEB]/60">
            <td className="sticky left-0 z-10 border-r border-slate-200 bg-[#FFFBEB] px-5 py-4 text-xs font-semibold uppercase tracking-wider text-[#92400E]">
              Primary Problem / Blocker
            </td>
            {projects.map((p) => {
              const primaryHighlight = p.problem_highlights?.[0];
              const fallbackText =
                p.challenges_reported || p.needs_development || null;

              return (
                <td
                  key={p.project_id}
                  className="px-5 py-4 align-top text-xs text-[#475569]"
                >
                  {primaryHighlight ? (
                    <div className="space-y-1">
                      <span className="inline-block rounded bg-[#FFF1F2] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#BE123C]">
                        {primaryHighlight.severity} · {primaryHighlight.area}
                      </span>
                      <p className="leading-relaxed text-[#0F172A]">
                        {primaryHighlight.issue}
                      </p>
                    </div>
                  ) : fallbackText ? (
                    <p className="leading-relaxed text-[#0F172A]">
                      {fallbackText}
                    </p>
                  ) : (
                    <span className="italic text-[#64748B]">
                      No explicit blocker reported
                    </span>
                  )}
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
