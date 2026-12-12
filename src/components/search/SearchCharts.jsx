import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function MinimalTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-sm">
      {label && (
        <p className="mb-1.5 font-medium text-[#0F172A]">{label}</p>
      )}
      <div className="space-y-1">
        {payload.map((entry) => (
          <div
            key={entry.name}
            className="flex items-center justify-between gap-4 font-mono"
          >
            <span className="flex items-center gap-1.5 text-[#64748B]">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color || entry.fill }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-[#0F172A]">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SearchCharts({ gapAnalysis, projects = [] }) {
  const matrix = gapAnalysis?.matrix || [];
  const systemicGaps = gapAnalysis?.systemicGaps || [];

  const coverageData = matrix.map((row) => ({
    name: row.option_name,
    checked: row.checkedCount,
    unchecked: row.uncheckedCount,
    not_stated: row.notStatedCount,
  }));

  // Aggregate recurring problem areas from per-repo problem_highlights
  const areaStats = new Map();
  for (const p of projects) {
    for (const h of p.problem_highlights || []) {
      const area = (h.area || "General").trim();
      const entry = areaStats.get(area) || {
        area,
        total: 0,
        blocker: 0,
      };
      entry.total += 1;
      if (h.severity === "blocker") entry.blocker += 1;
      areaStats.set(area, entry);
    }
  }

  const problemAreasData = Array.from(areaStats.values())
    .sort((a, b) => b.total - a.total)
    .slice(0, 6);

  if (coverageData.length === 0 && projects.length === 0) {
    return null;
  }

  const coverageTakeaway =
    systemicGaps.length > 0
      ? `${systemicGaps.slice(0, 2).join(" & ")} remain 0% covered across ${projects.length} matched projects.`
      : `Capability coverage breakdown across ${projects.length} analyzed sources.`;

  const blockerTakeaway =
    problemAreasData.length > 0
      ? `"${problemAreasData[0].area}" is the most frequent bottleneck (${problemAreasData[0].total} documented hits).`
      : "No explicit blocker areas were documented across this cohort.";

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Chart 1: Horizontal Stacked Capability Coverage */}
      <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 lg:col-span-7 space-y-4">
        <div className="space-y-1">
          <h3 className="font-display text-base font-semibold tracking-tight text-[#0F172A]">
            Capability Coverage Profile
          </h3>
          <p className="text-xs text-[#64748B]">{coverageTakeaway}</p>
        </div>

        <div
          className="w-full"
          style={{ height: `${Math.max(220, coverageData.length * 40 + 44)}px` }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={coverageData}
              layout="vertical"
              margin={{ top: 4, right: 24, left: 4, bottom: 4 }}
              barSize={18}
            >
              <CartesianGrid horizontal={false} stroke="#F1F5F9" />
              <XAxis
                type="number"
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#64748B",
                  fontSize: 11,
                  fontFamily: "JetBrains Mono, monospace",
                }}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={155}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#64748B",
                  fontSize: 11,
                  fontFamily: "JetBrains Mono, monospace",
                }}
              />
              <Tooltip content={<MinimalTooltip />} cursor={{ fill: "#F8FAFC" }} />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{
                  fontSize: "11px",
                  fontFamily: "JetBrains Mono, monospace",
                  paddingTop: "8px",
                }}
              />
              <Bar
                dataKey="checked"
                name="Checked"
                stackId="cov"
                fill="#10B981"
                radius={[0, 0, 0, 0]}
              />
              <Bar
                dataKey="unchecked"
                name="Unchecked"
                stackId="cov"
                fill="#F43F5E"
              />
              <Bar
                dataKey="not_stated"
                name="Not Stated"
                stackId="cov"
                fill="#CBD5E1"
                radius={[0, 9, 9, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Chart 2: Horizontal Blocker Frequency */}
      <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 lg:col-span-5 space-y-4">
        <div className="space-y-1">
          <h3 className="font-display text-base font-semibold tracking-tight text-[#0F172A]">
            Recurring Blocker Frequency
          </h3>
          <p className="text-xs text-[#64748B]">{blockerTakeaway}</p>
        </div>

        {problemAreasData.length > 0 ? (
          <div
            className="w-full"
            style={{
              height: `${Math.max(220, problemAreasData.length * 40 + 28)}px`,
            }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={problemAreasData}
                layout="vertical"
                margin={{ top: 4, right: 32, left: 4, bottom: 4 }}
                barSize={18}
              >
                <CartesianGrid horizontal={false} stroke="#F1F5F9" />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#64748B",
                    fontSize: 11,
                    fontFamily: "JetBrains Mono, monospace",
                  }}
                />
                <YAxis
                  type="category"
                  dataKey="area"
                  width={135}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#64748B",
                    fontSize: 11,
                    fontFamily: "JetBrains Mono, monospace",
                  }}
                />
                <Tooltip content={<MinimalTooltip />} cursor={{ fill: "#F8FAFC" }} />
                <Bar dataKey="total" name="Reports" radius={[0, 9, 9, 0]}>
                  {problemAreasData.map((entry, idx) => (
                    <Cell
                      key={entry.area}
                      fill={idx === 0 ? "#F59E0B" : "#F43F5E"}
                    />
                  ))}
                  <LabelList
                    dataKey="total"
                    position="right"
                    style={{
                      fill: "#0F172A",
                      fontSize: 11,
                      fontFamily: "JetBrains Mono, monospace",
                      fontWeight: 600,
                    }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="flex h-52 items-center justify-center rounded-lg border border-dashed border-[#E2E8F0] bg-[#F8FAFC] px-4 text-center text-xs text-[#64748B]">
            No explicit technical blockers documented in this cohort.
          </div>
        )}
      </section>
    </div>
  );
}
