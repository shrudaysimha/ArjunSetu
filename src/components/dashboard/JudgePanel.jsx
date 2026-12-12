import { useMemo, useState } from "react";
import {
  CheckSquare,
  ExternalLink,
  Scale,
  ShieldAlert,
  Sparkles,
  Square,
  Wrench,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { LivePitchEvaluator } from "./LivePitchEvaluator";

function MinimalCoverageTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-sm">
      {label && <p className="mb-1 font-medium text-[#0F172A]">{label}</p>}
      <div className="flex items-center gap-2 font-mono text-[#64748B]">
        <span>Coverage:</span>
        <span className="font-semibold text-[#0F172A]">{payload[0].value}%</span>
      </div>
    </div>
  );
}

const DIFFICULTY_STYLES = {
  Beginner: "bg-[#ECFDF5] text-[#047857]",
  Intermediate: "bg-[#FEF3C7] text-[#B45309]",
  Advanced: "bg-[#FFF1F2] text-[#BE123C]",
};

export function JudgePanel({
  query = "",
  projects = [],
  gapAnalysis = null,
  problemStatements = [],
  developerChallenges = [],
  detailedReport = null,
  optionCoverage = [],
  totalProjects = 0,
  gapFrequencies = {},
  themes = [],
  showPitchEvaluator = true,
}) {
  const [bridgedIndices, setBridgedIndices] = useState(() => new Set());

  const projectCount = projects.length || totalProjects;
  const matrix = gapAnalysis?.matrix || [];

  const overbuiltOptions = useMemo(
    () =>
      [...matrix]
        .filter((row) => row.checkedCount > 0)
        .sort((a, b) => b.checkedCount - a.checkedCount),
    [matrix],
  );

  const untouchedOptions = useMemo(
    () => matrix.filter((row) => row.checkedCount === 0),
    [matrix],
  );

  const originalityScore =
    matrix.length > 0
      ? Math.round((untouchedOptions.length / matrix.length) * 100)
      : 0;

  // Aggregate ranked recurring technical blockers from problem_highlights + developerChallenges
  const rankedBlockers = useMemo(() => {
    const map = new Map();

    const addBlocker = (label, repoTitle, githubUrl) => {
      const clean = (label || "").trim();
      if (!clean) return;
      const existing = map.get(clean) || {
        label: clean,
        count: 0,
        repos: new Map(),
      };
      if (repoTitle && !existing.repos.has(repoTitle)) {
        existing.repos.set(repoTitle, githubUrl || null);
        existing.count += 1;
      }
      map.set(clean, existing);
    };

    for (const p of projects) {
      for (const h of p.problem_highlights || []) {
        addBlocker(
          `${h.area}: ${h.issue}`,
          p.title || p.name,
          p.html_url || p.github_url,
        );
      }
    }

    for (const dc of developerChallenges) {
      for (const ch of dc.challenges || []) {
        addBlocker(ch, dc.project_title, dc.github_url);
      }
    }

    return Array.from(map.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [projects, developerChallenges]);

  const toggleBridged = (idx) => {
    setBridgedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const rubric = detailedReport?.judge_rubric_insights || null;

  const avgCoverage =
    optionCoverage.length > 0
      ? Math.round(
          optionCoverage.reduce(
            (sum, item) => sum + (item.coverage_percentage || 0),
            0,
          ) / optionCoverage.length,
        )
      : 0;

  const totalGapHits = Object.values(gapFrequencies).reduce(
    (sum, n) => sum + n,
    0,
  );

  return (
    <div className="space-y-6">
      {showPitchEvaluator && <LivePitchEvaluator themes={themes} />}

      {/* Section 1: Uncovered Theme Gaps & Originality Benchmarks */}
      {(matrix.length > 0 || detailedReport) && (
        <section className="rounded-lg border border-[#E2E8F0] border-l-4 border-l-[#F59E0B] bg-[#FFFFFF] p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-[#D97706]" />
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Uncovered Theme Gaps &amp; Originality Benchmarks
                  {query ? ` — "${query}"` : ""}
                </h2>
              </div>
              {detailedReport?.executive_analysis && (
                <p className="text-xs leading-relaxed text-[#64748B]">
                  {detailedReport.executive_analysis}
                </p>
              )}
            </div>

            <div className="flex items-center gap-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-4 py-2.5">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#92400E]">
                  Originality Benchmark
                </p>
                <p className="font-mono text-lg font-bold text-[#D97706]">
                  {originalityScore}% unsolved
                </p>
              </div>
              <span className="font-mono text-xs text-[#78350F]">
                ({untouchedOptions.length}/{matrix.length} untouched)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Overbuilt / Common Features (Lower Novelty)
              </p>
              {overbuiltOptions.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {overbuiltOptions.map((o) => (
                    <span
                      key={o.option_id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#0F172A]"
                    >
                      <span>{o.option_name}</span>
                      <span className="font-mono text-[11px] text-[#047857]">
                        {o.checkedCount}/{projectCount}
                      </span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#64748B]">
                  No common features detected across this cohort yet.
                </p>
              )}
            </div>

            <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-4 space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#92400E]">
                Untouched / Systemic Gaps (High Novelty)
              </p>
              {untouchedOptions.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {untouchedOptions.map((o) => (
                    <span
                      key={o.option_id}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A] bg-[#FEF3C7] px-3 py-1 text-xs font-medium text-[#92400E]"
                    >
                      <span>{o.option_name}</span>
                      <span className="font-mono text-[11px]">
                        0/{projectCount}
                      </span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#78350F]">
                  Every evaluated capability has at least one existing
                  implementation.
                </p>
              )}
            </div>
          </div>

          {rubric && (
            <div className="grid grid-cols-1 gap-4 border-t border-[#E2E8F0] pt-4 md:grid-cols-3 text-xs">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 font-semibold text-[#0F172A]">
                  <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
                  <span>Novelty Gaps</span>
                </div>
                <ul className="list-disc pl-4 space-y-1 text-[#475569]">
                  {(rubric.novelty_gaps || []).map((g, i) => (
                    <li key={i}>{g}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 font-semibold text-[#0F172A]">
                  <ShieldAlert className="h-3.5 w-3.5 text-[#BE123C]" />
                  <span>Technical Risk Areas</span>
                </div>
                <ul className="list-disc pl-4 space-y-1 text-[#475569]">
                  {(rubric.technical_risk_areas || []).map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 font-semibold text-[#0F172A]">
                  <Scale className="h-3.5 w-3.5 text-[#047857]" />
                  <span>High-Impact Opportunities</span>
                </div>
                <ul className="list-disc pl-4 space-y-1 text-[#475569]">
                  {(rubric.high_impact_opportunities || []).map((o, i) => (
                    <li key={i}>{o}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Section 2: Top Recurring Technical Blockers */}
      <section className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-[#475569]" />
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Top Recurring Technical Blockers
            </h2>
          </div>
          <span className="font-mono text-xs text-[#64748B]">
            Ranked across {projectCount} analyzed repos
          </span>
        </div>

        {rankedBlockers.length > 0 ? (
          <div className="divide-y divide-[#E2E8F0]">
            {rankedBlockers.map((item, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#FFF1F2] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#BE123C]">
                      {item.count} {item.count === 1 ? "team" : "teams"}
                    </span>
                    <span className="text-xs font-medium text-[#0F172A]">
                      {item.label}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  {Array.from(item.repos.entries()).map(([title, url]) =>
                    url ? (
                      <a
                        key={title}
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[11px] text-[#D97706] hover:border-[#F59E0B]"
                      >
                        {title} <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span
                        key={title}
                        className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 font-mono text-[11px] text-[#475569]"
                      >
                        {title}
                      </span>
                    ),
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#64748B]">
            No explicit blockers were documented in this cohort&apos;s READMEs.
          </p>
        )}
      </section>

      {/* Section 3: Problem Statement Bank (Submission Evaluator) */}
      <section className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0F172A]">
              Problem Statement Bank (Submission Evaluator)
            </h2>
            <p className="text-xs text-[#64748B]">
              Score whether a student submission bridges an uncovered gap
              instead of repeating existing repositories
            </p>
          </div>

          {problemStatements.length > 0 && (
            <span className="rounded-md border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1 font-mono text-xs font-semibold text-[#92400E]">
              Submission Bridges: {bridgedIndices.size} /{" "}
              {problemStatements.length} gaps
            </span>
          )}
        </div>

        {problemStatements.length > 0 ? (
          <div className="divide-y divide-[#E2E8F0]">
            {problemStatements.map((ps, idx) => {
              const isChecked = bridgedIndices.has(idx);
              const diffCls =
                DIFFICULTY_STYLES[ps.difficulty] ||
                DIFFICULTY_STYLES.Intermediate;

              return (
                <div
                  key={`${ps.title}-${idx}`}
                  className={`flex flex-col gap-3 py-4 first:pt-1 last:pb-1 sm:flex-row sm:items-start sm:justify-between ${
                    isChecked ? "bg-[#ECFDF5]/40 -mx-3 px-3 rounded-md" : ""
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[#0F172A]">
                        {ps.title}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-medium ${diffCls}`}
                      >
                        {ps.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-[#64748B]">
                      <strong>What Repos Miss:</strong> {ps.what_repos_miss}
                    </p>
                    <p className="text-xs text-[#0F172A]">
                      <strong>Expected Direction:</strong>{" "}
                      {ps.proposed_direction}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleBridged(idx)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                      isChecked
                        ? "border-[#047857] bg-[#ECFDF5] text-[#047857]"
                        : "border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] hover:border-[#F59E0B] hover:bg-[#FFFBEB]"
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare className="h-4 w-4" />
                    ) : (
                      <Square className="h-4 w-4 text-[#64748B]" />
                    )}
                    <span>Check If Submission Bridges This Gap</span>
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-[#64748B]">
            Run a search first to populate the gap-derived problem statement
            evaluation bank.
          </p>
        )}
      </section>

      {/* Analytics KPIs + Coverage Chart (when /functions/v1/analytics data is available) */}
      {optionCoverage.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-xs">
              <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                Indexed Cohort Projects
              </p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#0F172A]">
                {totalProjects}
              </p>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-xs">
              <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                Avg Requirement Coverage
              </p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#047857]">
                {avgCoverage}%
              </p>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-xs">
              <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
                Logged Systemic Gap Hits
              </p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#D97706]">
                {totalGapHits}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-base font-semibold tracking-tight text-[#0F172A]">
                Stored Theme Requirement Coverage
              </h2>
              <p className="text-xs text-[#64748B]">
                Percentage of {totalProjects} indexed projects implementing each
                theme capability.
              </p>
            </div>

            <div
              className="w-full"
              style={{
                height: `${Math.max(200, optionCoverage.length * 38 + 32)}px`,
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={optionCoverage}
                  layout="vertical"
                  margin={{ top: 4, right: 40, left: 4, bottom: 4 }}
                  barSize={18}
                >
                  <CartesianGrid horizontal={false} stroke="#F1F5F9" />
                  <XAxis
                    type="number"
                    domain={[0, 100]}
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "#64748B",
                      fontSize: 11,
                      fontFamily: "JetBrains Mono, monospace",
                    }}
                    unit="%"
                  />
                  <YAxis
                    type="category"
                    dataKey="option_name"
                    width={150}
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "#64748B",
                      fontSize: 11,
                      fontFamily: "JetBrains Mono, monospace",
                    }}
                  />
                  <Tooltip
                    content={<MinimalCoverageTooltip />}
                    cursor={{ fill: "#F8FAFC" }}
                  />
                  <Bar
                    dataKey="coverage_percentage"
                    fill="#10B981"
                    radius={[0, 9, 9, 0]}
                  >
                    <LabelList
                      dataKey="coverage_percentage"
                      position="right"
                      formatter={(v) => `${v}%`}
                      style={{
                        fill: "#0F172A",
                        fontSize: 11,
                        fontFamily: "JetBrains Mono, monospace",
                        fontWeight: 600,
                      }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
