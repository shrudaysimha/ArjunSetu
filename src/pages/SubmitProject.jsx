import { useEffect, useState } from "react";
import { BookOpen, FileWarning, Github, Trophy } from "lucide-react";
import { GitHubImporter } from "../components/submission/GitHubImporter";
import { ProjectForm } from "../components/submission/ProjectForm";
import { useProjectSubmit } from "../hooks/useProjectSubmit";
import { fetchThemes } from "../services/apiService";

const SOURCE_TABS = [
  { id: "github", label: "GitHub Repo", icon: Github },
  { id: "hackathon", label: "Hackathon / Devpost", icon: Trophy },
  { id: "paper", label: "Research Paper", icon: BookOpen },
  { id: "postmortem", label: "Team Post-Mortem", icon: FileWarning },
];

export function SubmitProject() {
  const [themes, setThemes] = useState([]);
  const [sourceType, setSourceType] = useState("github");

  const {
    preview,
    previewLoading,
    submitting,
    error,
    submittedResult,
    loadGitHubPreview,
    submit,
  } = useProjectSubmit();

  useEffect(() => {
    fetchThemes()
      .then(setThemes)
      .catch(() => setThemes([]));
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-arch-grid -mx-6 -mt-8 border-b border-[#E2E8F0] px-6 py-7">
        <div className="mx-auto max-w-2xl space-y-1.5">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#D97706]">
            Multi-Source Ingestion
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
            Submit &amp; Index Knowledge Source
          </h1>
          <p className="text-sm text-[#64748B]">
            Index a GitHub repository, Hackathon/Devpost project, Research
            Paper, or Team Post-Mortem for multi-source gap comparison.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-2xl space-y-6">

      {/* Source-Type Selector Tabs */}
      <div
        role="tablist"
        aria-label="Source type"
        className="grid grid-cols-2 gap-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-1.5 shadow-2xs sm:grid-cols-4"
      >
        {SOURCE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = sourceType === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSourceType(tab.id)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition ${
                isActive
                  ? "bg-[#FEF3C7] text-[#92400E] shadow-2xs"
                  : "text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              }`}
            >
              <Icon
                className={`h-3.5 w-3.5 ${isActive ? "text-[#D97706]" : ""}`}
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      <div className="divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] shadow-xs">
        {sourceType === "github" && (
          <div className="p-6">
            <GitHubImporter
              onFetch={loadGitHubPreview}
              loading={previewLoading}
              preview={preview}
            />
          </div>
        )}

        <div className="p-6">
          <ProjectForm
            sourceType={sourceType}
            themes={themes}
            preview={preview}
            submitting={submitting}
            error={error}
            submittedResult={submittedResult}
            onSubmit={submit}
          />
        </div>
      </div>
      </div>
    </div>
  );
}
