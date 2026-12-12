import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  RefreshCw,
  Scale,
  X,
} from "lucide-react";
import { SearchBar } from "../components/search/SearchBar";
import { FilterPanel } from "../components/search/FilterPanel";
import { SearchSkeleton } from "../components/search/SearchSkeleton";
import { ProblemStatementsCard } from "../components/search/ProblemStatementsCard";
import { SummaryReportCard } from "../components/search/SummaryReportCard";
import { SearchCharts } from "../components/search/SearchCharts";
import { GapHighlightCard } from "../components/gaps/GapHighlightCard";
import { ComparisonMatrix } from "../components/search/ComparisonMatrix";
import { RepoBreakdownGrid } from "../components/search/RepoBreakdownGrid";
import { JudgePanel } from "../components/dashboard/JudgePanel";
import { useVectorSearch } from "../hooks/useVectorSearch";
import { useProjectContext } from "../contexts/ProjectContext";
import { fetchThemes } from "../services/apiService";

export function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [themes, setThemes] = useState([]);
  const [judgeMode, setJudgeMode] = useState(false);
  const [dismissedWarnings, setDismissedWarnings] = useState(false);
  const [filters, setFilters] = useState({
    theme_id: null,
    year: null,
    tech: null,
    source_type: "all",
  });

  const {
    results,
    loading,
    error,
    isEmpty,
    page,
    defaultStages,
    currentStage,
    completedStages,
    runSearch,
    retry,
  } = useVectorSearch();
  const { setLatestAnalysis } = useProjectContext();

  useEffect(() => {
    if (results && query.trim()) {
      setLatestAnalysis(query.trim(), results);
      setDismissedWarnings(false);
    }
  }, [results, query, setLatestAnalysis]);

  useEffect(() => {
    fetchThemes()
      .then(setThemes)
      .catch(() => setThemes([]));
  }, []);

  const buildSearchPayload = useCallback(
    (q, targetPage = 1) => ({
      query: q.trim(),
      theme_id: filters.theme_id,
      year: filters.year,
      tech: filters.tech,
      source_types: [filters.source_type || "all"],
      page: targetPage,
    }),
    [filters],
  );

  const handleSearch = useCallback(
    (q) => {
      setQuery(q);
      if (q.trim()) {
        setSearchParams({ q: q.trim() }, { replace: true });
        runSearch(buildSearchPayload(q, 1));
      }
    },
    [buildSearchPayload, runSearch, setSearchParams],
  );

  useEffect(() => {
    if (query.trim()) {
      runSearch(buildSearchPayload(query, 1));
    }
  }, [buildSearchPayload, query, runSearch]);

  const handlePageChange = (targetPage) => {
    if (!query.trim() || loading) return;
    runSearch(buildSearchPayload(query, targetPage));
  };

  const reportPayload = results
    ? {
        overview:
          results.detailed_report?.executive_analysis ||
          results.summary_report?.overview,
        top_challenges: results.summary_report?.top_challenges || [],
      }
    : null;

  const allWarnings = [
    ...(results?.source_warnings || []),
    ...(results?.ai_warnings || []),
  ];

  return (
    <div className="space-y-6">
      <div className="bg-arch-grid -mx-6 -mt-8 border-b border-[#E2E8F0] px-6 py-7 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#D97706]">
              Gap &amp; Evidence Explorer
            </span>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
              Search &amp; Comparison Workspace
            </h1>
          </div>
          {query.trim() && (
            <span className="rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1 font-mono text-xs text-[#475569]">
              query: &quot;{query.trim()}&quot;
            </span>
          )}
        </div>
        <SearchBar
          initialQuery={initialQuery}
          onSearch={handleSearch}
          disabled={loading}
        />
        <FilterPanel themes={themes} filters={filters} onChange={setFilters} />
      </div>

      {results && !loading && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-3 shadow-2xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-[#475569]">
              Batch {results.page ?? page} • {results.projects?.length ?? 0} results
              {results.cached ? " (cached)" : ""}
            </span>
            {results.source_counts && (
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
                <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-slate-700">
                  GitHub: {results.source_counts.github ?? 0}
                </span>
                <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-indigo-700">
                  Papers: {results.source_counts.paper ?? 0}
                </span>
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-amber-800">
                  Hackathons: {results.source_counts.hackathon ?? 0}
                </span>
                {(results.source_counts.postmortem ?? 0) > 0 && (
                  <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-emerald-700">
                    Post-Mortems: {results.source_counts.postmortem}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="View mode"
              className="inline-flex rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-0.5"
            >
              <button
                type="button"
                onClick={() => setJudgeMode(false)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  !judgeMode
                    ? "bg-[#FFFFFF] text-[#0F172A] shadow-2xs"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                Builder / Comparison View
              </button>
              <button
                type="button"
                onClick={() => setJudgeMode(true)}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                  judgeMode
                    ? "bg-[#FEF3C7] text-[#92400E] shadow-2xs"
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                <Scale className="h-3.5 w-3.5 text-[#D97706]" />
                Judge &amp; Ideation View
              </button>
            </div>

            {(results.page ?? page) > 1 && (
              <button
                type="button"
                disabled={loading}
                onClick={() => handlePageChange((results.page ?? page) - 1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A] transition hover:bg-[#F8FAFC] disabled:opacity-50"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous
              </button>
            )}

            <button
              type="button"
              disabled={loading || results.has_more === false}
              onClick={() => handlePageChange((results.page ?? page) + 1)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#D97706] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#B45309] disabled:opacity-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh / Next 5 Repos
            </button>
          </div>
        </div>
      )}

      {loading && (
        <SearchSkeleton
          stages={defaultStages}
          currentStage={currentStage}
          completedStages={completedStages}
        />
      )}

      {error && (
        <div className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-6 shadow-xs space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#BE123C]" />
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Search could not be completed
              </h2>
              <p className="font-mono text-xs text-[#BE123C]">{error}</p>
            </div>
          </div>
          {query.trim() && (
            <button
              type="button"
              onClick={retry}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#BE123C] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#9F1239]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry Search
            </button>
          )}
        </div>
      )}

      {isEmpty && (
        <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-10 text-center shadow-xs">
          <p className="text-sm font-medium text-[#0F172A]">
            No matching sources found
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Try broadening your search query or resetting the filters above.
          </p>
        </div>
      )}

      {results && !loading && (
        <div className="space-y-6">
          {allWarnings.length > 0 && !dismissedWarnings && (
            <div className="flex items-start justify-between gap-3 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs text-[#92400E]">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
                <div className="space-y-1">
                  <p className="font-semibold text-[#0F172A]">
                    Partial source / AI notice
                  </p>
                  {allWarnings.map((w, idx) => (
                    <p key={idx} className="font-mono text-[11px]">
                      {w}
                    </p>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDismissedWarnings(true)}
                aria-label="Dismiss warning"
                className="rounded p-1 text-[#92400E] hover:bg-[#FEF3C7]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {judgeMode ? (
            <JudgePanel
              query={query}
              projects={results.projects}
              gapAnalysis={results.gap_analysis}
              problemStatements={results.problem_statements}
              developerChallenges={results.developer_challenges}
              detailedReport={results.detailed_report}
            />
          ) : (
            <>
              <ProblemStatementsCard
                problemStatements={results.problem_statements}
              />

              <SummaryReportCard
                summaryReport={reportPayload}
                projectsCount={results.projects?.length ?? 0}
                systemicGapsCount={
                  results.gap_analysis?.systemicGaps?.length ?? 0
                }
                challengesCount={results.developer_challenges?.length ?? 0}
              />

              <SearchCharts
                gapAnalysis={results.gap_analysis}
                projects={results.projects}
              />

              <GapHighlightCard
                gapAnalysis={results.gap_analysis}
                projects={results.projects}
                developerChallenges={results.developer_challenges}
              />

              <ComparisonMatrix
                projects={results.projects}
                gapAnalysis={results.gap_analysis}
              />

              <RepoBreakdownGrid projects={results.projects} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
