import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
        <p className="mb-1 font-medium text-[#0F172A]">{label}</p>
      )}
      <div className="flex items-center gap-2 font-mono text-[#64748B]">
        <span>Gap hits:</span>
        <span className="font-semibold text-[#0F172A]">{payload[0].value}</span>
      </div>
    </div>
  );
}

export function TrendAnalytics({ gapFrequencies = {} }) {
  const chartData = Object.entries(gapFrequencies)
    .map(([gap, count]) => ({ gap, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const topGap = chartData[0]?.gap;

  return (
    <section className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 space-y-4">
      <div className="space-y-1">
        <h2 className="font-display text-base font-semibold tracking-tight text-[#0F172A]">
          Systemic Gap Frequencies
        </h2>
        <p className="text-xs text-[#64748B]">
          {topGap
            ? `"${topGap}" is the most frequently flagged uncovered capability across searches.`
            : "How often each requirement was flagged as an uncovered gap in searches."}
        </p>
      </div>

      {chartData.length === 0 ? (
        <p className="py-10 text-center text-sm text-[#64748B]">
          No systemic gap logs recorded yet.
        </p>
      ) : (
        <div
          className="w-full"
          style={{ height: `${Math.max(200, chartData.length * 40 + 32)}px` }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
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
                dataKey="gap"
                width={150}
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: "#64748B",
                  fontSize: 11,
                  fontFamily: "JetBrains Mono, monospace",
                }}
              />
              <Tooltip content={<MinimalTooltip />} cursor={{ fill: "#F8FAFC" }} />
              <Bar dataKey="count" radius={[0, 9, 9, 0]}>
                {chartData.map((entry, idx) => (
                  <Cell
                    key={entry.gap}
                    fill={idx === 0 ? "#F59E0B" : "#F43F5E"}
                  />
                ))}
                <LabelList
                  dataKey="count"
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
      )}
    </section>
  );
}
