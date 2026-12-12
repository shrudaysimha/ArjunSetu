import { CheckCircle2, CircleDot, Loader2 } from "lucide-react";

export function SearchSkeleton({
  stages = [],
  currentStage = "",
  completedStages = [],
}) {
  const activeIdx = Math.max(0, stages.indexOf(currentStage));
  const progressPct =
    stages.length > 0
      ? Math.min(100, Math.round(((activeIdx + 1) / stages.length) * 100))
      : 33;

  return (
    <div className="space-y-6">
      {/* Live Agent Progress Bar */}
      <div className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
            <Loader2 className="h-4 w-4 animate-spin text-[#D97706]" />
            <span>{currentStage || "Running multi-source gap audit..."}</span>
          </div>
          <span className="font-mono text-xs font-medium text-[#D97706]">
            {progressPct}%
          </span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
          <div
            className="h-full rounded-full bg-[#F59E0B] transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {stages.map((label) => {
            const isDone = completedStages.includes(label);
            const isActive = currentStage === label && !isDone;
            return (
              <div
                key={label}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                  isDone
                    ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]"
                    : isActive
                      ? "border-[#FDE68A] bg-[#FFFBEB] font-medium text-[#0F172A]"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8]"
                }`}
              >
                {isDone ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#047857]" />
                ) : isActive ? (
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#D97706]" />
                ) : (
                  <CircleDot className="h-3.5 w-3.5 shrink-0 text-slate-300" />
                )}
                <span className="truncate">{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Architectural Skeleton Layout */}
      <div className="space-y-6 animate-pulse">
        {/* 3-card Problem Statement Row */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-44 rounded-xl border border-[#E2E8F0] border-t-4 border-t-[#FDE68A] bg-[#FFFFFF] p-5 space-y-3"
            >
              <div className="flex justify-between">
                <div className="h-4 w-3/4 rounded bg-slate-200" />
                <div className="h-5 w-16 rounded-full bg-[#FEF3C7]" />
              </div>
              <div className="h-12 rounded-md bg-[#FFFBEB]" />
              <div className="h-12 rounded-md bg-[#F8FAFC]" />
            </div>
          ))}
        </div>

        {/* 2 Recharts Placeholders */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[1, 2].map((c) => (
            <div
              key={c}
              className="h-64 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 space-y-4"
            >
              <div className="h-4 w-44 rounded bg-slate-200" />
              <div className="flex h-44 items-end gap-3 pt-4">
                <div className="h-24 flex-1 rounded-t bg-slate-100" />
                <div className="h-36 flex-1 rounded-t bg-slate-200" />
                <div className="h-20 flex-1 rounded-t bg-slate-100" />
                <div className="h-32 flex-1 rounded-t bg-slate-200" />
                <div className="h-28 flex-1 rounded-t bg-slate-100" />
              </div>
            </div>
          ))}
        </div>

        {/* ComparisonMatrix Skeleton */}
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]">
          <div className="h-14 border-b border-[#E2E8F0] bg-[#F1F5F9]" />
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4 last:border-b-0"
            >
              <div className="h-4 w-44 rounded bg-slate-200" />
              <div className="h-6 w-20 rounded-full bg-[#ECFDF5]" />
              <div className="h-6 w-20 rounded-full bg-[#FFF1F2]" />
              <div className="h-6 w-20 rounded-full bg-[#F1F5F9]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
