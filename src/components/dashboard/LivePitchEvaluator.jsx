import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Gavel,
  Loader2,
  Save,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import {
  fetchPitchEvaluations,
  fetchThemes,
  savePitchEvaluation,
  searchProjects,
} from "../../services/apiService";
import { Badge } from "../common/Badge";
import { SourceBadge } from "../common/SourceBadge";

const SCORE_LEVELS = [1, 2, 3, 4, 5];

function evaluatePitchCapability(pitchText, optionName) {
  const normalizedPitch = pitchText.toLowerCase();
  const words = optionName
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);

  if (words.length === 0) return false;
  const matches = words.filter((w) => normalizedPitch.includes(w));
  return matches.length >= 1;
}

export function LivePitchEvaluator({ themes: propThemes }) {
  const { user } = useAuth();
  const [themes, setThemes] = useState(propThemes || []);
  const [teamName, setTeamName] = useState("");
  const [themeId, setThemeId] = useState("");
  const [pitchSummary, setPitchSummary] = useState("");
  const [githubUrl, setGithubUrl] = useState("");

  const [auditing, setAuditing] = useState(false);
  const [auditError, setAuditError] = useState(null);
  const [auditData, setAuditData] = useState(null);
  const [activePopover, setActivePopover] = useState(null);

  // Scorecard state
  const [bridgesGap, setBridgesGap] = useState(false);
  const [blockerScore, setBlockerScore] = useState(3);
  const [feasibilityScore, setFeasibilityScore] = useState(3);
  const [originalityScore, setOriginalityScore] = useState(3);
  const [judgeNotes, setJudgeNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  const [saveError, setSaveError] = useState(null);

  const [evaluations, setEvaluations] = useState([]);
  const [loadingEvals, setLoadingEvals] = useState(false);

  useEffect(() => {
    if (propThemes && propThemes.length > 0) {
      setThemes(propThemes);
    } else {
      fetchThemes()
        .then(setThemes)
        .catch(() => setThemes([]));
    }
  }, [propThemes]);

  useEffect(() => {
    if (!user) return;
    setLoadingEvals(true);
    fetchPitchEvaluations(15)
      .then(setEvaluations)
      .catch(() => setEvaluations([]))
      .finally(() => setLoadingEvals(false));
  }, [user]);

  const matchedProjects = useMemo(
    () => (auditData?.projects || []).slice(0, 4),
    [auditData],
  );
  const matrix = useMemo(
    () => auditData?.gap_analysis?.matrix || [],
    [auditData],
  );

  // Compute pitch coverage + 3-metric verdict strip
  const pitchAnalysis = useMemo(() => {
    if (!auditData) return null;

    const combinedPitchText = `${pitchSummary} ${githubUrl}`.trim();
    const pitchStatusByOption = {};
    let gapsBridgedCount = 0;

    for (const row of matrix) {
      const covered = evaluatePitchCapability(combinedPitchText, row.option_name);
      pitchStatusByOption[row.option_id] = covered
        ? {
            status: "checked",
            evidence: "Mentioned in student pitch summary.",
          }
        : {
            status: "unchecked",
            evidence: "Not addressed in student pitch summary.",
          };

      if (row.isSystemicGap && covered) {
        gapsBridgedCount += 1;
      }
    }

    const similarities = matchedProjects
      .map((p) => (typeof p.similarity === "number" ? p.similarity : null))
      .filter((s) => s !== null);

    const overlapPct =
      similarities.length > 0
        ? Math.round(
            (similarities.reduce((sum, s) => sum + s, 0) / similarities.length) *
              100,
          )
        : 0;

    const blockerAreas = new Set();
    for (const p of matchedProjects) {
      for (const h of p.problem_highlights || []) {
        if (h.area) blockerAreas.add(h.area.trim());
      }
    }
    const addressedBlockers = Array.from(blockerAreas).filter((area) =>
      evaluatePitchCapability(combinedPitchText, area),
    ).length;

    return {
      pitchStatusByOption,
      overlapPct,
      gapsBridgedCount,
      totalSystemicGaps: (auditData?.gap_analysis?.systemicGaps || []).length,
      addressedBlockers,
      totalBlockers: blockerAreas.size,
    };
  }, [auditData, matrix, matchedProjects, pitchSummary, githubUrl]);

  const handleAuditPitch = async (e) => {
    e.preventDefault();
    if (!pitchSummary.trim()) {
      setAuditError("Enter the student's pitch summary before auditing.");
      return;
    }

    setAuditing(true);
    setAuditError(null);
    setSaveMessage(null);
    setSaveError(null);

    try {
      const result = await searchProjects({
        query: pitchSummary.trim().slice(0, 220),
        themeId: themeId || undefined,
        limit: 4,
      });
      setAuditData(result);

      const sysGaps = result?.gap_analysis?.systemicGaps || [];
      const anyGapMatched = sysGaps.some((g) =>
        evaluatePitchCapability(pitchSummary, g),
      );
      setBridgesGap(anyGapMatched);
    } catch (err) {
      setAuditError(
        err instanceof Error ? err.message : "Failed to audit pitch.",
      );
    } finally {
      setAuditing(false);
    }
  };

  const handleSaveEvaluation = async (e) => {
    e.preventDefault();
    if (!user) {
      setSaveError("Sign in as a judge or organizer to save evaluations.");
      return;
    }
    if (!teamName.trim() || !pitchSummary.trim()) {
      setSaveError("Team name and pitch summary are required to save.");
      return;
    }

    setSaving(true);
    setSaveError(null);
    setSaveMessage(null);

    try {
      const pitchTitle =
        pitchSummary.trim().length > 64
          ? `${pitchSummary.trim().slice(0, 61)}...`
          : pitchSummary.trim();

      const saved = await savePitchEvaluation({
        judge_id: user.id,
        team_name: teamName.trim(),
        pitch_title: pitchTitle,
        pitch_summary: pitchSummary.trim(),
        theme_id: themeId || null,
        github_url: githubUrl.trim() || null,
        overlap_score: pitchAnalysis?.overlapPct ?? 0,
        bridges_gap: bridgesGap,
        rubric_scores: {
          avoids_past_blockers: blockerScore,
          technical_feasibility: feasibilityScore,
          originality: originalityScore,
        },
        judge_notes: judgeNotes.trim() || null,
      });

      const themeObj = themes.find((t) => t.id === themeId);
      setEvaluations((prev) => [
        { ...saved, themes: themeObj ? { title: themeObj.title } : null },
        ...prev,
      ]);
      setSaveMessage(`Saved evaluation for ${teamName.trim()}.`);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Failed to save evaluation.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Pitch Evaluator Input Card */}
      <section className="rounded-xl border border-[#E2E8F0] border-t-2 border-t-[#F59E0B] bg-[#FFFFFF] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Gavel className="h-4 w-4 text-[#D97706]" />
              <h2 className="font-display text-base font-semibold tracking-tight text-[#0F172A]">
                Live Pitch Evaluator
              </h2>
            </div>
            <p className="text-xs text-[#64748B]">
              Enter a student team&apos;s live pitch to benchmark overlap,
              systemic gaps bridged, and past team blockers side-by-side.
            </p>
          </div>
          <span className="rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#B45309]">
            REAL-TIME AUDIT
          </span>
        </div>

        <form onSubmit={handleAuditPitch} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#0F172A]">
                Team / Student Name
              </label>
              <input
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                placeholder="e.g., Team MedBridge"
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#0F172A]">
                GitHub URL (Optional)
              </label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/team/repo"
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 font-mono text-xs text-[#0F172A] placeholder-[#94A3B8] focus:border-[#F59E0B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#0F172A]">
              Pitch Idea / Summary
            </label>
            <textarea
              rows={3}
              value={pitchSummary}
              onChange={(e) => setPitchSummary(e.target.value)}
              placeholder="Describe what the team is pitching right now (e.g., Offline-first medicine reminder with automated IVR voice calls and regional language support for elderly patients)..."
              className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#F59E0B] focus:outline-none"
            />
          </div>

          {auditError && (
            <div className="rounded-lg border border-[#FECDD3] bg-[#FFF1F2] px-3.5 py-2.5 text-xs text-[#BE123C]">
              {auditError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="font-mono text-[11px] text-[#64748B]">
              Retrieves top 4 similar GitHub repos, papers &amp; hackathons
            </span>
            <button
              type="submit"
              disabled={auditing}
              className="inline-flex items-center gap-2 rounded-lg bg-[#D97706] px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-[#B45309] disabled:opacity-50"
            >
              {auditing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Auditing Pitch...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Compare &amp; Audit Pitch</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Pitch Verdict Strip + Side-by-Side Comparison Matrix + Live Judge Scorecard */}
      {auditData && pitchAnalysis && (
        <div className="space-y-6">
          {/* 3-Metric Pitch Verdict Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                Similarity Overlap
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#0F172A]">
                {pitchAnalysis.overlapPct}%
              </p>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Avg match vs top {matchedProjects.length} prior builds
              </p>
            </div>

            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#92400E]">
                Systemic Gaps Bridged
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#D97706]">
                {pitchAnalysis.gapsBridgedCount} / {pitchAnalysis.totalSystemicGaps}
              </p>
              <p className="mt-0.5 text-xs text-[#92400E]">
                Uncovered capabilities addressed by pitch
              </p>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-4">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                Known Blockers Addressed
              </p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#047857]">
                {pitchAnalysis.addressedBlockers} / {pitchAnalysis.totalBlockers}
              </p>
              <p className="mt-0.5 text-xs text-[#64748B]">
                Prior team bottlenecks mentioned in pitch
              </p>
            </div>
          </div>

          {/* 12-Col Matrix + Scorecard */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            {/* Side-by-Side Pitch Comparison Matrix (8 cols) */}
            <div className="xl:col-span-8 overflow-x-auto rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]">
              <table className="w-full min-w-[660px] border-collapse text-left text-sm">
                <thead className="border-b border-[#E2E8F0] bg-[#F1F5F9]">
                  <tr>
                    <th className="sticky left-0 z-20 min-w-[180px] border-r border-[#E2E8F0] bg-[#F1F5F9] px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-[#475569]">
                      Capability
                    </th>

                    {/* Column 1: Student Pitch (Live) */}
                    <th className="min-w-[170px] border-t-2 border-t-[#F59E0B] border-r border-[#E2E8F0] bg-[#FFFBEB] px-4 py-3.5 align-top">
                      <div className="space-y-1">
                        <span className="inline-flex items-center rounded-full bg-[#FEF3C7] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#B45309]">
                          Student Pitch (Live)
                        </span>
                        <p className="text-sm font-semibold text-[#0F172A]">
                          {teamName.trim() || "Current Team"}
                        </p>
                      </div>
                    </th>

                    {/* Columns 2-5: Top Similar Existing Projects */}
                    {matchedProjects.map((p) => {
                      const sourceUrl =
                        p.html_url ||
                        p.source_url ||
                        p.github_url ||
                        p.source_links?.[0]?.url ||
                        null;
                      return (
                        <th
                          key={p.project_id}
                          className="min-w-[170px] px-4 py-3.5 align-top"
                        >
                          <div className="space-y-1">
                            <SourceBadge sourceType={p.source_type || "github"} />
                            <p className="text-xs font-semibold text-[#0F172A] line-clamp-2">
                              {p.title}
                            </p>
                            <div className="flex items-center gap-2 font-mono text-[11px] font-normal text-[#64748B]">
                              {typeof p.similarity === "number" && (
                                <span>{Math.round(p.similarity * 100)}%</span>
                              )}
                              {sourceUrl && (
                                <a
                                  href={sourceUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-0.5 text-[#D97706] hover:underline"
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

                <tbody className="divide-y divide-[#E2E8F0]">
                  {matrix.map((row) => {
                    const pitchCell =
                      pitchAnalysis.pitchStatusByOption[row.option_id];
                    return (
                      <tr key={row.option_id} className="hover:bg-[#F8FAFC]">
                        <td className="sticky left-0 z-10 border-r border-[#E2E8F0] bg-[#FFFFFF] px-4 py-3 font-medium text-[#0F172A]">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs">{row.option_name}</span>
                            {row.isSystemicGap && (
                              <span className="rounded bg-[#FEF3C7] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#D97706]">
                                gap
                              </span>
                            )}
                          </div>
                        </td>

                        <td
                          title={pitchCell?.evidence}
                          className="border-r border-[#E2E8F0] bg-[#FFFBEB]/40 px-4 py-3"
                        >
                          <Badge status={pitchCell?.status || "unchecked"} />
                        </td>

                        {matchedProjects.map((p) => {
                          const cell = row.projectBreakdown?.[p.project_id] || {
                            status: "not_stated",
                            evidence: "No explicit documentation available.",
                          };
                          const key = `${row.option_id}:${p.project_id}`;
                          const isOpen = activePopover === key;
                          return (
                            <td
                              key={p.project_id}
                              title={cell.evidence}
                              className="relative px-4 py-3"
                            >
                              <Badge
                                status={cell.status}
                                active={isOpen}
                                onClick={() =>
                                  setActivePopover(isOpen ? null : key)
                                }
                              />
                              {isOpen && (
                                <div className="absolute left-3 top-11 z-30 w-64 rounded-lg border border-slate-200 bg-white p-3 shadow-lg">
                                  <p className="font-mono text-[11px] leading-relaxed text-[#0F172A]">
                                    {cell.evidence}
                                  </p>
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Live Judge Scorecard (4 cols) */}
            <form
              onSubmit={handleSaveEvaluation}
              className="xl:col-span-4 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 space-y-4 h-fit"
            >
              <div className="border-b border-[#E2E8F0] pb-3">
                <h3 className="font-display text-sm font-semibold text-[#0F172A]">
                  Live Judge Scorecard
                </h3>
                <p className="text-xs text-[#64748B]">
                  Score {teamName.trim() || "this team"} during the pitch
                </p>
              </div>

              {/* Toggle: Bridges Uncovered Gap */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#0F172A]">
                  Bridges Uncovered Gap
                </span>
                <button
                  type="button"
                  onClick={() => setBridgesGap((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-medium transition ${
                    bridgesGap
                      ? "border-[#10B981] bg-[#ECFDF5] text-[#047857]"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]"
                  }`}
                >
                  {bridgesGap ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Yes
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3.5 w-3.5" /> No
                    </>
                  )}
                </button>
              </div>

              {/* 1-5 Ratings */}
              {[
                {
                  label: "Avoids Past Team Blockers",
                  value: blockerScore,
                  setter: setBlockerScore,
                },
                {
                  label: "Technical Feasibility",
                  value: feasibilityScore,
                  setter: setFeasibilityScore,
                },
                {
                  label: "Originality",
                  value: originalityScore,
                  setter: setOriginalityScore,
                },
              ].map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#0F172A]">
                      {item.label}
                    </span>
                    <span className="font-mono text-[#64748B]">
                      {item.value}/5
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {SCORE_LEVELS.map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => item.setter(n)}
                        className={`rounded-md border py-1 font-mono text-xs font-medium transition ${
                          item.value === n
                            ? "border-[#F59E0B] bg-[#FEF3C7] text-[#92400E]"
                            : "border-[#E2E8F0] bg-[#FFFFFF] text-[#64748B] hover:bg-[#F8FAFC]"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              <div>
                <label className="mb-1 block text-xs font-medium text-[#0F172A]">
                  Judge Notes
                </label>
                <textarea
                  rows={2}
                  value={judgeNotes}
                  onChange={(e) => setJudgeNotes(e.target.value)}
                  placeholder="Quick feedback or follow-up questions..."
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-xs text-[#0F172A] placeholder-[#94A3B8] focus:border-[#F59E0B] focus:outline-none"
                />
              </div>

              {saveError && (
                <p className="text-xs text-[#BE123C]">{saveError}</p>
              )}
              {saveMessage && (
                <p className="text-xs text-[#047857]">{saveMessage}</p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1E293B] disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Evaluation</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Recent Evaluated Pitches Table */}
      <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold tracking-tight text-[#0F172A]">
              Recent Evaluated Pitches
            </h3>
            <p className="text-xs text-[#64748B]">
              Side-by-side log of student teams scored in this session and
              persisted to Supabase
            </p>
          </div>
          <span className="font-mono text-xs text-[#64748B]">
            {evaluations.length} saved
          </span>
        </div>

        {loadingEvals ? (
          <div className="flex items-center gap-2 py-4 text-xs text-[#64748B]">
            <Loader2 className="h-4 w-4 animate-spin text-[#D97706]" />
            <span>Loading saved pitch evaluations...</span>
          </div>
        ) : evaluations.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#64748B]">
            No pitches evaluated yet. Audit a team above and click &quot;Save
            Evaluation&quot; to compare teams here.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-xs">
              <thead className="border-b border-[#E2E8F0] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                <tr>
                  <th className="py-2.5 pr-4">Team</th>
                  <th className="py-2.5 pr-4">Pitch</th>
                  <th className="py-2.5 pr-4">Overlap</th>
                  <th className="py-2.5 pr-4">Bridges Gap</th>
                  <th className="py-2.5 pr-4">Blockers</th>
                  <th className="py-2.5 pr-4">Feasibility</th>
                  <th className="py-2.5 pr-4">Originality</th>
                  <th className="py-2.5">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {evaluations.map((ev) => (
                  <tr key={ev.id} className="hover:bg-[#F8FAFC]">
                    <td className="py-3 pr-4 font-semibold text-[#0F172A]">
                      {ev.team_name}
                    </td>
                    <td className="max-w-[220px] truncate py-3 pr-4 text-[#475569]">
                      {ev.pitch_title}
                    </td>
                    <td className="py-3 pr-4 font-mono text-[#0F172A]">
                      {ev.overlap_score}%
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 font-mono text-[11px] font-medium ${
                          ev.bridges_gap
                            ? "bg-[#ECFDF5] text-[#047857]"
                            : "bg-[#FFF1F2] text-[#BE123C]"
                        }`}
                      >
                        {ev.bridges_gap ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono text-[#0F172A]">
                      {ev.rubric_scores?.avoids_past_blockers ?? "-"}/5
                    </td>
                    <td className="py-3 pr-4 font-mono text-[#0F172A]">
                      {ev.rubric_scores?.technical_feasibility ?? "-"}/5
                    </td>
                    <td className="py-3 pr-4 font-mono text-[#0F172A]">
                      {ev.rubric_scores?.originality ?? "-"}/5
                    </td>
                    <td className="max-w-[200px] truncate py-3 text-[#64748B]">
                      {ev.judge_notes || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
