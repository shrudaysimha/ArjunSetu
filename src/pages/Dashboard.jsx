import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Search, ShieldAlert } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useProjectContext } from "../contexts/ProjectContext";
import { useAnalytics } from "../hooks/useAnalytics";
import { fetchThemes } from "../services/apiService";
import { JudgePanel } from "../components/dashboard/JudgePanel";
import { TrendAnalytics } from "../components/dashboard/TrendAnalytics";
import { HistoryChart } from "../components/dashboard/HistoryChart";

export function Dashboard() {
  const { user, role, loading: authLoading } = useAuth();
  const {
    searchQuery,
    projects,
    gapAnalysis,
    problemStatements,
    developerChallenges,
    detailedReport,
    hasAnalysis,
  } = useProjectContext();
  const { data, loading, error, fetchAnalytics } = useAnalytics();

  const [themes, setThemes] = useState([]);
  const [themeId, setThemeId] = useState("");
  const [year, setYear] = useState("");

  useEffect(() => {
    fetchThemes()
      .then(setThemes)
      .catch(() => setThemes([]));
  }, []);

  useEffect(() => {
    if (!authLoading && user && (role === "organizer" || role === "judge")) {
      fetchAnalytics({
        themeId: themeId || undefined,
        year: year ? Number.parseInt(year, 10) : undefined,
      });
    }
  }, [authLoading, user, role, themeId, year, fetchAnalytics]);

  if (authLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-[#64748B]">
        <Loader2 className="h-5 w-5 animate-spin text-[#D97706]" />
        <span>Loading session...</span>
      </div>
    );
  }

  if (!user || (role !== "organizer" && role !== "judge")) {
    return (
      <div className="mx-auto max-w-lg rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-6 text-center space-y-2">
        <ShieldAlert className="mx-auto h-7 w-7 text-[#D97706]" />
        <h2 className="text-base font-semibold text-[#0F172A]">
          Organizer or Judge Access Required
        </h2>
        <p className="text-sm text-[#64748B]">
          Your current role is{" "}
          <code className="font-mono font-semibold text-[#0F172A]">{role}</code>
          . Sign in with an organizer or judge account to view analytics.
        </p>
      </div>
    );
  }

  const derivedGapFrequencies = (() => {
    if (
      data?.systemic_gap_frequencies &&
      Object.keys(data.systemic_gap_frequencies).length > 0
    ) {
      return data.systemic_gap_frequencies;
    }
    const freq = {};
    for (const g of gapAnalysis?.systemicGaps || []) {
      freq[g] = 1;
    }
    return freq;
  })();

  const derivedSubmissionsByYear = (() => {
    if (
      data?.submissions_by_year &&
      Object.keys(data.submissions_by_year).length > 0
    ) {
      return data.submissions_by_year;
    }
    const byYear = {};
    for (const p of projects) {
      if (p.submission_year) {
        const y = String(p.submission_year);
        byYear[y] = (byYear[y] ?? 0) + 1;
      }
    }
    return byYear;
  })();

  const showEmptyPrompt = !loading && !hasAnalysis && !data;

  return (
    <div className="space-y-6">
      <div className="bg-arch-grid -mx-6 -mt-8 border-b border-[#E2E8F0] px-6 py-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#D97706]">
              Evaluation &amp; Telemetry
            </span>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
              Judge &amp; Organizer Dashboard
            </h1>
            <p className="text-sm text-[#64748B]">
              Originality benchmarks, recurring blockers, problem statement bank,
              and cohort trends.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <input
              type="number"
              placeholder="Year (e.g. 2025)"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-36 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 font-mono text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#F59E0B] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center gap-2 py-12 text-[#64748B]">
          <Loader2 className="h-5 w-5 animate-spin text-[#D97706]" />
          <span>Loading analytics...</span>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-5 text-sm text-[#92400E] space-y-2">
          <p className="font-semibold text-[#0F172A]">
            Stored DB Analytics Unavailable ({error})
          </p>
          <p className="text-xs text-[#64748B]">
            Run this in Supabase SQL Editor to grant{" "}
            <code className="font-mono">judge</code> access in{" "}
            <code className="font-mono">public.profiles</code>:{" "}
            <code className="font-mono text-[#0F172A]">
              update public.profiles set role = &apos;judge&apos; where email = &apos;{user?.email}&apos;;
            </code>
          </p>
        </div>
      )}

      {!loading && (
        <div className="space-y-6">
          <JudgePanel
            query={searchQuery}
            projects={projects}
            gapAnalysis={gapAnalysis}
            problemStatements={problemStatements}
            developerChallenges={developerChallenges}
            detailedReport={detailedReport}
            optionCoverage={data?.option_coverage || []}
            totalProjects={data?.total_projects || projects.length}
            gapFrequencies={derivedGapFrequencies}
            themes={themes}
          />

          {(hasAnalysis || data) ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <TrendAnalytics gapFrequencies={derivedGapFrequencies} />
              <HistoryChart submissionsByYear={derivedSubmissionsByYear} />
            </div>
          ) : (
            showEmptyPrompt && (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center space-y-3">
                <Search className="mx-auto h-6 w-6 text-[#D97706]" />
                <h2 className="font-display text-base font-semibold text-[#0F172A]">
                  No cohort trends loaded yet
                </h2>
                <p className="mx-auto max-w-md text-xs text-[#64748B]">
                  Use the Live Pitch Evaluator above to audit a student pitch,
                  or run a search to populate cohort trend graphs.
                </p>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#D97706] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#B45309]"
                >
                  Go to Search
                </Link>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
