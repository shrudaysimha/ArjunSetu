import { useState } from "react";
import { Github, Loader2 } from "lucide-react";

export function GitHubImporter({ onFetch, loading, preview }) {
  const [url, setUrl] = useState("");
  const [validationError, setValidationError] = useState("");

  const handleFetch = async (e) => {
    e.preventDefault();
    setValidationError("");

    if (!/^https:\/\/(www\.)?github\.com\/[^/]+\/[^/]+/i.test(url.trim())) {
      setValidationError(
        "Please enter a valid https://github.com/<owner>/<repo> URL.",
      );
      return;
    }

    await onFetch(url.trim());
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[#0F172A]">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FEF3C7] font-mono text-xs font-semibold text-[#D97706]">
            1
          </span>
          <h2 className="text-sm font-semibold">
            Paste GitHub Repository URL
          </h2>
        </div>
        <Github className="h-4 w-4 text-[#64748B]" />
      </div>

      <form onSubmit={handleFetch} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://github.com/owner/repository"
          className="flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 font-mono text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#D97706] focus:bg-[#FFFFFF] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2.5 text-sm font-medium text-[#0F172A] shadow-2xs transition hover:bg-[#F8FAFC] disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-[#D97706]" />
              Fetching...
            </>
          ) : (
            "Preview README"
          )}
        </button>
      </form>

      {validationError && (
        <p className="text-xs text-[#BE123C]">{validationError}</p>
      )}

      {preview && (
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono font-semibold text-[#0F172A]">
              {preview.owner}/{preview.repo}
            </span>
            <div className="flex flex-wrap gap-1.5 font-mono text-xs text-[#475569]">
              {preview.language && (
                <span className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-0.5">
                  {preview.language}
                </span>
              )}
              {preview.license && (
                <span className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-0.5">
                  {preview.license}
                </span>
              )}
              {preview.topics?.slice(0, 4).map((t) => (
                <span
                  key={t}
                  className="rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2 py-0.5"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
          {preview.description && (
            <p className="text-sm text-[#475569]">{preview.description}</p>
          )}
          <p className="font-mono text-xs text-[#64748B]">
            Extracted README: {preview.readme_markdown?.length ?? 0} chars
          </p>
        </div>
      )}
    </div>
  );
}
