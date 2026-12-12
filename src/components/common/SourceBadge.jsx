import { BookOpen, FileWarning, Github, Trophy } from "lucide-react";

const SOURCE_META = {
  github: {
    label: "GitHub",
    className: "border-slate-200 bg-slate-100 text-slate-700",
    Icon: Github,
  },
  hackathon: {
    label: "Hackathon",
    className: "border-amber-200 bg-amber-50 text-amber-800",
    Icon: Trophy,
  },
  paper: {
    label: "Research Paper",
    className: "border-indigo-200 bg-indigo-50 text-indigo-700",
    Icon: BookOpen,
  },
  postmortem: {
    label: "Post-Mortem",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Icon: FileWarning,
  },
};

export function SourceBadge({ sourceType = "github" }) {
  const meta = SOURCE_META[sourceType] || SOURCE_META.github;
  const Icon = meta.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide ${meta.className}`}
    >
      <Icon className="h-3 w-3" />
      <span>{meta.label}</span>
    </span>
  );
}
