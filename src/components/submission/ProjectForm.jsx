import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";

const SOURCE_PLACEHOLDERS = {
  github: {
    urlLabel: "GitHub URL",
    urlPlaceholder: "https://github.com/owner/repo",
    overviewLabel: "Manual Overview (Fallback if no README)",
    overviewPlaceholder: "Describe features, architecture, and setup...",
  },
  hackathon: {
    urlLabel: "Hackathon / Devpost URL *",
    urlPlaceholder: "https://devpost.com/software/project-name",
    overviewLabel: "Project Write-up *",
    overviewPlaceholder:
      "Describe what your hackathon team built, how it works, and the tech stack...",
  },
  paper: {
    urlLabel: "Research Paper URL (arXiv / DOI / PDF) *",
    urlPlaceholder: "https://arxiv.org/abs/2401.00001",
    overviewLabel: "Paper Abstract & Findings *",
    overviewPlaceholder:
      "Paste the abstract, methodology, and key findings...",
  },
  postmortem: {
    urlLabel: "Post-Mortem / Blog URL",
    urlPlaceholder: "https://medium.com/@team/postmortem",
    overviewLabel: "Project Summary *",
    overviewPlaceholder:
      "Summarize the system or product your team built before the post-mortem...",
  },
};

export function ProjectForm({
  sourceType = "github",
  themes = [],
  preview,
  submitting,
  error,
  submittedResult,
  onSubmit,
}) {
  const [title, setTitle] = useState("");
  const [themeId, setThemeId] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [submissionYear, setSubmissionYear] = useState(
    new Date().getFullYear(),
  );
  const [manualOverview, setManualOverview] = useState("");
  const [challengesReported, setChallengesReported] = useState("");

  useEffect(() => {
    if (sourceType === "github" && preview) {
      if (!title && preview.repo) {
        setTitle(preview.repo);
      }
      if (preview.html_url) {
        setSourceUrl(preview.html_url);
      }
      if (!manualOverview && preview.description) {
        setManualOverview(preview.description);
      }
    }
  }, [sourceType, preview, title, manualOverview]);

  const copy = SOURCE_PLACEHOLDERS[sourceType] || SOURCE_PLACEHOLDERS.github;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !themeId) return;

    await onSubmit({
      title: title.trim(),
      theme_id: themeId,
      source_type: sourceType,
      source_url: sourceUrl.trim() || undefined,
      github_url: sourceType === "github" ? sourceUrl.trim() || undefined : undefined,
      submission_year: Number(submissionYear),
      manual_overview: manualOverview.trim() || undefined,
      challenges_reported: challengesReported.trim() || undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex items-center gap-2 text-[#0F172A]">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FEF3C7] font-mono text-xs font-semibold text-[#D97706]">
          {sourceType === "github" ? "2" : "1"}
        </span>
        <h2 className="text-sm font-semibold">
          {sourceType === "github"
            ? "Confirm Details & Index Repository"
            : "Submit Details for Gemini Indexing"}
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. MedVoice Offline"
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#D97706] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Theme *
          </label>
          <select
            required
            value={themeId}
            onChange={(e) => setThemeId(e.target.value)}
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#D97706] focus:bg-[#FFFFFF] focus:outline-none"
          >
            <option value="">Select a theme</option>
            {themes.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#64748B]">
            {copy.urlLabel}
          </label>
          <input
            type="url"
            required={sourceType === "hackathon" || sourceType === "paper"}
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder={copy.urlPlaceholder}
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 font-mono text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#D97706] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Year *
          </label>
          <input
            type="number"
            required
            min="2000"
            max="2030"
            value={submissionYear}
            onChange={(e) => setSubmissionYear(e.target.value)}
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 font-mono text-sm text-[#0F172A] focus:border-[#D97706] focus:bg-[#FFFFFF] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#64748B]">
          {copy.overviewLabel}
        </label>
        <textarea
          rows={4}
          required={sourceType !== "github"}
          value={manualOverview}
          onChange={(e) => setManualOverview(e.target.value)}
          placeholder={copy.overviewPlaceholder}
          className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#D97706] focus:bg-[#FFFFFF] focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#64748B]">
          Challenges &amp; Post-Mortem {sourceType === "postmortem" ? "*" : "(Optional)"}
        </label>
        <textarea
          rows={3}
          required={sourceType === "postmortem"}
          value={challengesReported}
          onChange={(e) => setChallengesReported(e.target.value)}
          placeholder="What technical blockers, bugs, or missing pieces did your team run into?"
          className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#D97706] focus:bg-[#FFFFFF] focus:outline-none"
        />
      </div>

      {error && (
        <div className="rounded-lg border border-[#FECDD3] bg-[#FFF1F2] p-3 text-sm text-[#BE123C]">
          {error}
        </div>
      )}

      {submittedResult && (
        <div className="flex items-center gap-2 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] p-3 text-sm text-[#047857]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            Indexed ({submittedResult.source_type || sourceType}). ID:{" "}
            <code className="font-mono text-xs">{submittedResult.project_id}</code>
          </span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#D97706] px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#B45309] disabled:opacity-50"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Extracting Capabilities &amp; Indexing...
          </>
        ) : (
          "Submit & Index Entry"
        )}
      </button>
    </form>
  );
}
