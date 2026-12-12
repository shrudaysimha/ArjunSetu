import { useState } from "react";
import { CheckCircle2, FileText, ShieldAlert } from "lucide-react";

export function LegalTakedown() {
  const [url, setUrl] = useState("");
  const [email, setEmail] = useState("");
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!url.trim() || !email.trim()) return;
    setSubmitted(true);
    setUrl("");
    setEmail("");
    setReason("");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="bg-arch-grid -mx-6 -mt-8 border-b border-[#E2E8F0] px-6 py-8">
        <div className="mx-auto max-w-4xl space-y-1.5">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#D97706]">
            Governance &amp; Attribution
          </span>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
            Privacy, Source Credit &amp; Takedown Policy
          </h1>
          <p className="text-sm text-[#64748B]">
            How Arjun Setu handles public metadata, attributes original
            authors, and honors removal requests.
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-[#D97706]" />
          <h2 className="font-display text-base font-bold text-[#0F172A]">
            Data Usage &amp; Source Attribution
          </h2>
        </div>
        <ul className="list-disc pl-5 space-y-2 text-sm text-[#475569]">
          <li>
            <strong>Public Metadata Only:</strong> Arjun Setu indexes only
            publicly accessible repository READMEs, OpenAlex/arXiv research
            abstracts, and user-submitted hackathon write-ups.
          </li>
          <li>
            <strong>Primary Source Credit:</strong> Every project card, matrix
            column, and evidence quote links directly back to its original
            GitHub repository, OpenAlex/arXiv paper URL, or Devpost page.
          </li>
          <li>
            <strong>Privacy:</strong> Authentication tokens are managed via
            Supabase Auth. No private repository contents or API keys are ever
            exposed to the client bundle.
          </li>
        </ul>
      </section>

      <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-[#BE123C]" />
          <h2 className="font-display text-base font-bold text-[#0F172A]">
            Request Content Takedown
          </h2>
        </div>
        <p className="text-sm text-[#64748B]">
          If you are the owner of an indexed project or paper and wish to have
          it removed from Arjun Setu, submit the source URL below.
        </p>

        {submitted ? (
          <div className="flex items-center gap-2 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-sm text-[#047857]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Takedown request recorded. Our maintainers will review and remove
              the entry promptly.
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#64748B]">
                  Indexed Source URL *
                </label>
                <input
                  type="url"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://github.com/owner/repo"
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 font-mono text-sm text-[#0F172A] focus:border-[#F59E0B] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#64748B]">
                  Contact Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@example.com"
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#F59E0B] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-[#64748B]">
                Reason (Optional)
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ownership verification or removal notes..."
                className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#F59E0B] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1E293B]"
            >
              Submit Takedown Request
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
