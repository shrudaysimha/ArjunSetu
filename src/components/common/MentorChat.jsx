import { useEffect, useRef, useState } from "react";
import { Loader2, MessageSquare, Send, Sparkles, X } from "lucide-react";
import { useProjectContext } from "../../contexts/ProjectContext";
import { askMentor } from "../../services/apiService";

const GENERAL_STARTERS = [
  "How should I scope an MVP for a 24-hour hackathon?",
  "What tech stack avoids setup bottlenecks during demos?",
  "How do I validate that my idea solves a real gap?",
];

export function MentorChat() {
  const {
    searchQuery,
    projects,
    gapAnalysis,
    problemStatements,
    hasAnalysis,
  } = useProjectContext();

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState(null);

  const listEndRef = useRef(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, open]);

  const starterChips = hasAnalysis
    ? [
        `Which gap in "${searchQuery}" is easiest to win with?`,
        "What technical blockers should our team avoid based on these repos?",
        "Suggest a 24-hour MVP stack referencing the matched sources.",
      ]
    : GENERAL_STARTERS;

  const buildSearchContext = () => {
    if (!hasAnalysis) return {};
    return {
      searchQuery,
      systemicGaps: gapAnalysis?.systemicGaps || [],
      problemStatements: (problemStatements || []).slice(0, 4).map((ps) => ({
        title: ps.title,
        what_repos_miss: ps.what_repos_miss,
        proposed_direction: ps.proposed_direction,
      })),
      projects: (projects || []).slice(0, 8).map((p) => ({
        title: p.title || p.name,
        source_type: p.source_type || "github",
        tech_stack: p.detected_tech_stack || p.tech_stack || [],
        html_url: p.html_url || p.source_url || p.github_url || null,
        problem_highlights: (p.problem_highlights || []).slice(0, 2).map((h) => ({
          area: h.area,
          issue: h.issue,
          severity: h.severity,
        })),
      })),
    };
  };

  const sendMessage = async (textToSend, isRetry = false) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const historySnapshot = messages.slice(-6).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    if (!isRetry) {
      setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
      setInput("");
    }

    setLoading(true);
    setError(null);
    setLastFailedPrompt(null);

    try {
      const { reply } = await askMentor({
        message: trimmed,
        history: historySnapshot,
        searchContext: buildSearchContext(),
      });

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Mentor request failed";
      setError(msg);
      setLastFailedPrompt(trimmed);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed inset-x-3 bottom-4 z-50 flex flex-col items-end gap-3 sm:inset-x-auto sm:bottom-5 sm:right-5">
      {open && (
        <aside
          aria-label="Ask Mentor chat drawer"
          className="flex h-[min(520px,calc(100vh-6rem))] w-full flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-xl sm:w-[380px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 shrink-0 text-[#D97706]" />
                <h2 className="text-sm font-semibold text-[#0F172A]">
                  Arjun Setu Mentor
                </h2>
              </div>
              <span className="inline-block max-w-full truncate rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#92400E]">
                {hasAnalysis
                  ? `Context: ${searchQuery} (${projects.length} sources)`
                  : "General Hackathon Help"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Mentor chat"
              className="rounded-md p-1 text-[#64748B] hover:bg-slate-200/60 hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]/60">
            {messages.length === 0 && !loading && (
              <div className="space-y-3 pt-2">
                <p className="text-xs text-[#64748B]">
                  Ask doubts about implementation steps, systemic gaps, or how
                  to improve on the retrieved projects:
                </p>
                <div className="space-y-2">
                  {starterChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => sendMessage(chip)}
                      className="block w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-left text-xs font-medium text-[#0F172A] transition hover:border-[#F59E0B] hover:bg-[#FFFBEB]"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={idx}
                  className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                      isUser
                        ? "border border-[#FDE68A] bg-[#FEF3C7] text-[#0F172A]"
                        : "border border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] shadow-2xs"
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2.5 text-xs text-[#64748B] shadow-2xs">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D97706]" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#FECDD3] bg-[#FFF1F2] p-2.5 text-xs text-[#BE123C]">
                <span className="truncate">{error}</span>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    onClick={() => sendMessage(lastFailedPrompt, true)}
                    className="shrink-0 rounded border border-[#FECDD3] bg-white px-2 py-0.5 font-medium hover:bg-[#FFF1F2]"
                  >
                    Retry
                  </button>
                )}
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#E2E8F0] bg-[#FFFFFF] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a doubt about gaps or stack..."
              disabled={loading}
              className="flex-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-xs text-[#0F172A] placeholder-[#94A3B8] focus:border-[#F59E0B] focus:bg-[#FFFFFF] focus:outline-none disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="inline-flex items-center justify-center rounded-lg bg-[#D97706] p-2 text-white shadow-xs transition hover:bg-[#B45309] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </aside>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-full bg-[#D97706] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[#B45309]"
      >
        <MessageSquare className="h-4 w-4" />
        <span>Ask Mentor</span>
      </button>
    </div>
  );
}
