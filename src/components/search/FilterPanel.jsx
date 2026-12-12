const SOURCE_OPTIONS = [
  { value: "all", label: "All Sources" },
  { value: "github", label: "GitHub" },
  { value: "hackathon", label: "Hackathons / Devpost" },
  { value: "paper", label: "Research Papers" },
  { value: "postmortem", label: "Post-Mortems" },
];

export function FilterPanel({ themes = [], filters, onChange }) {
  const hasFilters = Boolean(
    filters.theme_id ||
      filters.year ||
      filters.tech ||
      (filters.source_type && filters.source_type !== "all"),
  );

  const handleField = (key, val) => {
    onChange({
      ...filters,
      [key]: val === "" ? null : val,
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-4 py-2.5 shadow-2xs">
      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-[#64748B]">Source Type</label>
        <select
          value={filters.source_type || "all"}
          onChange={(e) => handleField("source_type", e.target.value)}
          className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs text-[#0F172A] focus:border-[#F59E0B] focus:outline-none"
        >
          {SOURCE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-[#64748B]">Theme</label>
        <select
          value={filters.theme_id || ""}
          onChange={(e) => handleField("theme_id", e.target.value)}
          className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 text-xs text-[#0F172A] focus:border-[#F59E0B] focus:outline-none"
        >
          <option value="">All Themes</option>
          {themes.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-[#64748B]">Year</label>
        <select
          value={filters.year || ""}
          onChange={(e) =>
            handleField(
              "year",
              e.target.value ? Number.parseInt(e.target.value, 10) : null,
            )
          }
          className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 font-mono text-xs text-[#0F172A] focus:border-[#F59E0B] focus:outline-none"
        >
          <option value="">All Years</option>
          {[2026, 2025, 2024, 2023, 2022].map((yr) => (
            <option key={yr} value={yr}>
              {yr}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-[#64748B]">Tech Stack</label>
        <input
          type="text"
          placeholder="e.g. React, Python"
          value={filters.tech || ""}
          onChange={(e) => handleField("tech", e.target.value)}
          className="w-36 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1.5 font-mono text-xs text-[#0F172A] placeholder-[#94A3B8] focus:border-[#F59E0B] focus:outline-none"
        />
      </div>

      {hasFilters && (
        <button
          type="button"
          onClick={() =>
            onChange({
              theme_id: null,
              year: null,
              tech: null,
              source_type: "all",
            })
          }
          className="ml-auto text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
        >
          Reset
        </button>
      )}
    </div>
  );
}
