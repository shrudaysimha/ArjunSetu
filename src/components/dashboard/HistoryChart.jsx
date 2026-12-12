import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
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
        <p className="mb-1 font-mono font-semibold text-[#0F172A]">{label}</p>
      )}
      <div className="flex items-center gap-2 font-mono text-[#64748B]">
        <span>Submissions:</span>
        <span className="font-semibold text-[#0F172A]">{payload[0].value}</span>
      </div>
    </div>
  );
}

export function HistoryChart({ submissionsByYear = {} }) {
  const chartData = Object.entries(submissionsByYear)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([year, count]) => ({ year, count }));

  const total = chartData.reduce((sum, d) => sum + d.count, 0);
  const peak = chartData.reduce(
    (best, d) => (d.count > best.count ? d : best),
    { year: "", count: 0 },
  );

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 space-y-4">
      <div className="space-y-1">
        <h2 className="font-display text-base font-semibold tracking-tight text-[#0F172A]">
          Submissions by Year
        </h2>
        <p className="text-xs text-[#64748B]">
          {peak.year
            ? `${total} tracked projects across cohorts, peaking at ${peak.count} in ${peak.year}.`
            : "Historical hackathon project volume across cohorts."}
        </p>
      </div>

      {chartData.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#64748B]">
          No submission history available.
        </p>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 12, left: 0, bottom: 4 }}
              barSize={24}
            >
              <CartesianGrid vertical={false} stroke="#F1F5F9" />
              <XAxis
                dataKey="year"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#64748B",
                  fontSize: 11,
                  fontFamily: "JetBrains Mono, monospace",
                }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#64748B",
                  fontSize: 11,
                  fontFamily: "JetBrains Mono, monospace",
                }}
              />
              <Tooltip content={<MinimalTooltip />} cursor={{ fill: "#F8FAFC" }} />
              <Bar dataKey="count" fill="#F59E0B" radius={[9, 9, 0, 0]}>
                <LabelList
                  dataKey="count"
                  position="top"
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
      )}
    </section>
  );
}
