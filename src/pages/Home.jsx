import { Link, useNavigate } from "react-router-dom";
import {
  AlertOctagon,
  ArrowRight,
  BookOpen,
  Check,
  FileWarning,
  Github,
  MessageSquare,
  Minus,
  Scale,
  Trophy,
  X,
} from "lucide-react";
import { SearchBar } from "../components/search/SearchBar";

const STARTER_QUERIES = [
  "medicine reminder",
  "AI crop disease",
  "offline emergency mesh",
];

function RadarPill({ status }) {
  if (status === "checked") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2 py-0.5 font-mono text-[10px] font-medium text-[#047857]">
        <Check className="h-3 w-3" />
        checked
      </span>
    );
  }
  if (status === "unchecked") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF1F2] px-2 py-0.5 font-mono text-[10px] font-medium text-[#BE123C]">
        <X className="h-3 w-3" />
        unchecked
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#F1F5F9] px-2 py-0.5 font-mono text-[10px] font-medium text-[#475569]">
      <Minus className="h-3 w-3" />
      not_stated
    </span>
  );
}

const SOURCES = [
  {
    name: "GitHub Repositories",
    tag: "CODE + READMES",
    Icon: Github,
    hoverClass: "group-hover:text-[#0F172A] group-hover:border-slate-300",
  },
  {
    name: "OpenAlex / arXiv Papers",
    tag: "RESEARCH ABSTRACTS",
    Icon: BookOpen,
    hoverClass: "group-hover:text-indigo-700 group-hover:border-indigo-200",
  },
  {
    name: "Devpost & Hackathon Builds",
    tag: "PAST SUBMISSIONS",
    Icon: Trophy,
    hoverClass: "group-hover:text-[#B45309] group-hover:border-amber-200",
  },
  {
    name: "Team Post-Mortems",
    tag: "REAL BLOCKERS",
    Icon: FileWarning,
    hoverClass: "group-hover:text-[#047857] group-hover:border-emerald-200",
  },
];

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Enter Idea",
    desc: "Type a hackathon theme, domain problem, or product concept.",
  },
  {
    num: "02",
    title: "Multi-Source Retrieval",
    desc: "Queries live GitHub repos, arXiv/OpenAlex papers, and indexed builds in parallel.",
  },
  {
    num: "03",
    title: "AI Capability & Blocker Audit",
    desc: "Audits READMEs and abstracts into strict checked, unchecked, and not_stated evidence.",
  },
  {
    num: "04",
    title: "Gap-Derived Problem Statements",
    desc: "Outputs concrete whitespace opportunities and judge originality benchmarks.",
  },
];

export function Home() {
  const navigate = useNavigate();

  const handleSearch = (query) => {
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="space-y-20 pb-8">
      {/* Section 1: Left-aligned Hero */}
      <section className="bg-arch-grid -mx-6 -mt-8 border-b border-[#E2E8F0] px-6 py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <h1 className="font-display text-4xl font-bold tracking-tight text-[#0F172A] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.06]">
              Aim at the gap,{" "}
              <span className="text-[#D97706]">then bridge it.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#475569]">
              Arjun Setu maps GitHub repositories, research papers, and past
              hackathons to show exactly where teams got stuck and which
              capabilities remain unbuilt.
            </p>

            <div className="pt-1">
              <SearchBar onSearch={handleSearch} />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#64748B]">
                Try:
              </span>
              {STARTER_QUERIES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => handleSearch(term)}
                  className="rounded-full border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-1.5 text-xs font-medium text-[#0F172A] shadow-2xs transition hover:border-[#F59E0B] hover:bg-[#FFFBEB]"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Source Marquee / Coverage Strip */}
      <section className="space-y-3">
        <p className="text-center font-mono text-[11px] font-semibold uppercase tracking-widest text-[#64748B]">
          Multi-Source Evidence Indexed Live
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SOURCES.map(({ name, tag, Icon, hoverClass }) => (
            <div
              key={name}
              className="group card-lift flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-3.5"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] transition ${hoverClass}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#0F172A]">{name}</p>
                  <p className="font-mono text-[10px] text-[#64748B]">{tag}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Asymmetric Bento Feature Grid */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#D97706]">
              Capabilities
            </span>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              Built for builders, judges, and mentors
            </h2>
          </div>
          <Link
            to="/search?q=medicine%20reminder"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F172A] hover:text-[#D97706]"
          >
            <span>Explore live demo</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Card 1 (Wide - 7 cols): Tri-State Evidence Matrix */}
          <div className="card-lift rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 lg:col-span-7 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#047857]">
                01 / Zero Hallucinations
              </span>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Tri-State Evidence Matrix
              </h3>
              <p className="text-sm text-[#64748B]">
                Every checklist feature is verified strictly from READMEs and
                abstracts as <code className="font-mono text-xs">checked</code>,{" "}
                <code className="font-mono text-xs">unchecked</code>, or{" "}
                <code className="font-mono text-xs">not_stated</code>—with
                clickable source quotes.
              </p>
            </div>

            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#0F172A]">
                  Offline Data Storage
                </span>
                <div className="flex gap-1.5">
                  <RadarPill status="checked" />
                  <RadarPill status="not_stated" />
                </div>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#0F172A]">
                  Caregiver SMS Escalation
                </span>
                <div className="flex gap-1.5">
                  <RadarPill status="unchecked" />
                  <RadarPill status="unchecked" />
                </div>
              </div>
            </div>
          </div>

          {/* Card 2 (5 cols): Per-Repo Blocker Diagnostics */}
          <div className="card-lift rounded-2xl border border-[#E2E8F0] border-l-4 border-l-[#F59E0B] bg-[#FFFFFF] p-6 lg:col-span-5 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#B45309]">
                <AlertOctagon className="h-3.5 w-3.5" />
                <span>02 / Failure Audit</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Per-Repo Blocker Diagnostics
              </h3>
              <p className="text-sm text-[#64748B]">
                Surfaces real bugs, TODOs, and limitations teams documented so
                you avoid repeating known pitfalls.
              </p>
            </div>

            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold text-[#92400E]">
                  BLOCKER · Background Sync
                </span>
                <span className="font-mono text-[10px] text-[#B45309]">
                  3 repos
                </span>
              </div>
              <p className="text-xs text-[#78350F]">
                Android WorkManager alarms dropped on battery-saver devices.
              </p>
            </div>
          </div>

          {/* Card 3 (Bottom-left - 5 cols): Judge & Ideation Mode */}
          <div className="card-lift rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 lg:col-span-5 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#475569]">
                <Scale className="h-3.5 w-3.5 text-[#D97706]" />
                <span>03 / Originality Rubric</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Judge &amp; Ideation Mode
              </h3>
              <p className="text-sm text-[#64748B]">
                Separates overbuilt features from untouched white space and
                generates a rubric to score submission novelty.
              </p>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3">
              <span className="text-xs font-medium text-[#475569]">
                Domain Originality Benchmark
              </span>
              <span className="font-mono text-sm font-bold text-[#D97706]">
                60% unsolved
              </span>
            </div>
          </div>

          {/* Card 4 (Bottom-right - 7 cols): Arjun Mentor AI */}
          <div className="card-lift rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 lg:col-span-7 flex flex-col justify-between space-y-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#D97706]">
                <MessageSquare className="h-3.5 w-3.5" />
                <span>04 / Grounded Assistant</span>
              </div>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Arjun Mentor AI
              </h3>
              <p className="text-sm text-[#64748B]">
                Context-aware floating mentor grounded in your active search,
                systemic gaps, and matched repository URLs.
              </p>
            </div>

            <div className="space-y-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs">
              <div className="ml-auto w-fit rounded-lg border border-[#FDE68A] bg-[#FEF3C7] px-3 py-1.5 text-[#0F172A]">
                Which gap can we build reliably in 24 hours?
              </div>
              <div className="w-fit rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-[#475569]">
                Start with Caregiver Alert escalation—0/5 repos implement missed-dose SMS triggers.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: 4-Step Editorial Process Flow */}
      <section className="space-y-6">
        <div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#D97706]">
            Workflow
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#0F172A]">
            From raw idea to verified whitespace in seconds
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS_STEPS.map((step) => (
            <div
              key={step.num}
              className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 space-y-2.5"
            >
              <span className="font-mono text-xs font-semibold text-[#D97706]">
                {step.num}
              </span>
              <h3 className="font-display text-base font-bold text-[#0F172A]">
                {step.title}
              </h3>
              <p className="text-xs leading-relaxed text-[#64748B]">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 5: Bold Closing CTA Banner */}
      <section className="overflow-hidden rounded-2xl bg-[#0F172A] px-6 py-12 text-center sm:px-12">
        <div className="mx-auto max-w-2xl space-y-5">
          <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Don&apos;t start from zero. Start from the gap.
          </h2>
          <p className="text-sm text-slate-300">
            Search live repositories, arXiv papers, and hackathon builds—or index
            your own project write-up for gap comparison.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/search"
              className="inline-flex items-center gap-2 rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:bg-[#D97706] hover:text-white"
            >
              <span>Start a Search</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/submit"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/60 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-slate-500 hover:bg-slate-800"
            >
              Submit a Project
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
