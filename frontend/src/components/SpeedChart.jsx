import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function SpeedChart({ data }) {
  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="mb-4 font-display text-base text-ink-100">Speed over time</h3>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
          <XAxis
            dataKey="t"
            tickFormatter={(t) => `${t.toFixed(0)}s`}
            stroke="#5B6576"
            fontSize={12}
            fontFamily="JetBrains Mono"
          />
          <YAxis stroke="#5B6576" fontSize={12} fontFamily="JetBrains Mono" unit=" km/h" />
          <Tooltip
            contentStyle={{
              background: "#0A0E14",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 12,
              fontFamily: "JetBrains Mono",
              fontSize: 12,
            }}
            labelFormatter={(t) => `t = ${t}s`}
          />
          <Line type="monotone" dataKey="speed_kmh" stroke="#00D9FF" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
