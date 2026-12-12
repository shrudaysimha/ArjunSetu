import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  ExternalLink,
  Loader2,
  Send,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import {
  createCollaborationRequest,
  fetchProjectById,
  fetchProjectCollaborations,
  updateCollaborationStatus,
  verifyProjectOwnership,
} from "../services/apiService";
import { useAuth } from "../contexts/AuthContext";
import { Badge } from "../components/common/Badge";
import { SourceBadge } from "../components/common/SourceBadge";

export function ProjectDetails() {
  const { id } = useParams();
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [verifying, setVerifying] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState(null);

  const [collabMessage, setCollabMessage] = useState("");
  const [collabSending, setCollabSending] = useState(false);
  const [collabFeedback, setCollabFeedback] = useState(null);
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    setLoading(true);
    fetchProjectById(id)
      .then((proj) => {
        setProject(proj);
        if (user) {
          fetchProjectCollaborations(id).then(setRequests);
        }
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load project"),
      )
      .finally(() => setLoading(false));
  }, [id, user]);

  const handleVerifyOwnership = async () => {
    setVerifying(true);
    setVerifyMsg(null);
    try {
      const res = await verifyProjectOwnership(id);
      if (res.verified) {
        setProject((prev) => ({ ...prev, is_verified_ownership: true }));
        setVerifyMsg({ type: "success", text: "GitHub ownership verified!" });
      } else {
        setVerifyMsg({
          type: "warn",
          text:
            res.message ||
            "Could not verify ownership against your profile github_username.",
        });
      }
    } catch (err) {
      setVerifyMsg({
        type: "error",
        text: err instanceof Error ? err.message : "Verification failed",
      });
    } finally {
      setVerifying(false);
    }
  };

  const handleCollaborationSubmit = async (e) => {
    e.preventDefault();
    if (!collabMessage.trim()) return;
    setCollabSending(true);
    setCollabFeedback(null);
    try {
      const created = await createCollaborationRequest({
        project_id: id,
        message: collabMessage.trim(),
      });
      setRequests((prev) => [created, ...prev]);
      setCollabMessage("");
      setCollabFeedback({
        type: "success",
        text: "Collaboration request sent to the project owner.",
      });
    } catch (err) {
      setCollabFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Request failed",
      });
    } finally {
      setCollabSending(false);
    }
  };

  const handleStatusUpdate = async (reqId, status) => {
    try {
      await updateCollaborationStatus(reqId, status);
      setRequests((prev) =>
        prev.map((r) => (r.id === reqId ? { ...r, status } : r)),
      );
    } catch {
      // Ignore transient errors
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-[#64748B]">
        <Loader2 className="h-5 w-5 animate-spin text-[#D97706]" />
        <span>Loading project details...</span>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="rounded-lg border border-[#FECDD3] bg-[#FFF1F2] p-6 text-sm text-[#BE123C]">
        {error || "Project not found."}
      </div>
    );
  }

  const isOwner = Boolean(user && project.owner_id && user.id === project.owner_id);

  return (
    <div className="space-y-6">
      <Link
        to="/search"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#0F172A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Search
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2/3: Summary, Reported Challenges, Capabilities & Collaboration */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xs space-y-5">
            <div className="border-b border-[#E2E8F0] pb-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <SourceBadge sourceType={project.source_type || "github"} />
                <span className="font-mono text-xs text-[#64748B]">
                  {project.themes?.title} · {project.submission_year}
                </span>
              </div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[#0F172A]">
                {project.title}
              </h1>
            </div>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Summary
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#0F172A]">
                {project.summary || "No summary available."}
              </p>
            </div>

            {project.challenges_reported && (
              <div className="border-t border-[#E2E8F0] pt-4">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Reported Challenges
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  {project.challenges_reported}
                </p>
              </div>
            )}
          </div>

          {project.options?.length > 0 && (
            <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xs space-y-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Evaluated Requirements
              </h2>
              <div className="divide-y divide-[#E2E8F0]">
                {project.options.map((opt) => (
                  <div
                    key={opt.option_id}
                    className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-[#0F172A]">
                        {opt.option_name}
                      </p>
                      <p className="font-mono text-xs text-[#64748B]">
                        {opt.evidence_quote ||
                          "No explicit documentation available."}
                      </p>
                    </div>
                    <div className="shrink-0">
                      <Badge status={opt.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Request Collaboration Section */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#D97706]" />
              <h2 className="text-sm font-semibold text-[#0F172A]">
                Collaboration Requests
              </h2>
            </div>

            {user ? (
              <form onSubmit={handleCollaborationSubmit} className="space-y-3">
                <textarea
                  rows={3}
                  required
                  value={collabMessage}
                  onChange={(e) => setCollabMessage(e.target.value)}
                  placeholder="Propose how you'd like to collaborate or bridge an uncovered gap on this project..."
                  className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#94A3B8] focus:border-[#F59E0B] focus:bg-[#FFFFFF] focus:outline-none"
                />
                {collabFeedback && (
                  <p
                    className={`text-xs ${
                      collabFeedback.type === "success"
                        ? "text-[#047857]"
                        : "text-[#BE123C]"
                    }`}
                  >
                    {collabFeedback.text}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={collabSending || !collabMessage.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#D97706] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#B45309] disabled:opacity-50"
                >
                  {collabSending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Request Collaboration
                </button>
              </form>
            ) : (
              <p className="text-xs text-[#64748B]">
                <Link to="/login" className="font-medium text-[#D97706] hover:underline">
                  Sign in
                </Link>{" "}
                to send a collaboration request to this team.
              </p>
            )}

            {requests.length > 0 && (
              <div className="divide-y divide-[#E2E8F0] border-t border-[#E2E8F0] pt-3">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs"
                  >
                    <div className="space-y-0.5">
                      <p className="text-[#0F172A]">{req.message}</p>
                      <span className="font-mono text-[11px] uppercase text-[#64748B]">
                        Status: {req.status}
                      </span>
                    </div>
                    {isOwner && req.status === "pending" && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(req.id, "accepted")}
                          className="inline-flex items-center gap-1 rounded border border-[#A7F3D0] bg-[#ECFDF5] px-2 py-1 text-[11px] font-medium text-[#047857]"
                        >
                          <Check className="h-3 w-3" /> Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(req.id, "declined")}
                          className="inline-flex items-center gap-1 rounded border border-[#FECDD3] bg-[#FFF1F2] px-2 py-1 text-[11px] font-medium text-[#BE123C]"
                        >
                          <X className="h-3 w-3" /> Decline
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1/3 Sidebar: Ownership Verification, Tech Stack & Source Links */}
        <aside className="space-y-6">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-xs space-y-5">
            <div className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Ownership Status
              </h2>
              <div>
                {project.is_verified_ownership ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-xs font-medium text-[#047857]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Verified Owner
                  </span>
                ) : (
                  <div className="space-y-2">
                    <span className="inline-flex items-center rounded-full bg-[#F1F5F9] px-2.5 py-1 text-xs font-medium text-[#475569]">
                      Unverified
                    </span>
                    {isOwner && project.github_url && (
                      <button
                        type="button"
                        disabled={verifying}
                        onClick={handleVerifyOwnership}
                        className="block w-full rounded-lg border border-[#F59E0B] bg-[#FFFBEB] px-3 py-1.5 text-xs font-semibold text-[#92400E] transition hover:bg-[#FEF3C7] disabled:opacity-50"
                      >
                        {verifying ? "Verifying..." : "Verify Ownership via GitHub"}
                      </button>
                    )}
                  </div>
                )}
                {verifyMsg && (
                  <p className="mt-2 text-xs text-[#475569]">{verifyMsg.text}</p>
                )}
              </div>
            </div>

            {project.tech_stack?.length > 0 && (
              <div className="border-t border-[#E2E8F0] pt-4">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Tech Stack
                </h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {project.tech_stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 font-mono text-xs text-[#0F172A]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t border-[#E2E8F0] pt-4 space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                Source Links
              </h2>
              {project.github_url && (
                <a
                  href={project.github_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 font-mono text-xs font-medium text-[#0F172A] transition hover:border-[#F59E0B]"
                >
                  <span>GitHub Repository</span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#64748B]" />
                </a>
              )}
              {Array.isArray(project.source_links) &&
                project.source_links.length > 0 && (
                  <ul className="space-y-1 pt-1 font-mono text-xs">
                    {project.source_links.map((item, idx) => {
                      const url = typeof item === "string" ? item : item?.url;
                      const label =
                        typeof item === "string" ? item : item?.label || url;
                      if (!url) return null;
                      return (
                        <li key={`${url}-${idx}`} className="truncate">
                          <a
                            href={url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#D97706] hover:underline"
                          >
                            {label}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
