import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function SpeedChart({ data }) {
  return (
    <div className="glass-solid rounded-2xl p-5 shadow-card">
      <h3 className="mb-4 font-display text-base text-ink">Speed over time</h3>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
          <XAxis
            dataKey="t"
            tickFormatter={(t) => `${t.toFixed(0)}s`}
            stroke="#8A8A8F"
            fontSize={12}
            fontFamily="JetBrains Mono"
          />
          <YAxis stroke="#8A8A8F" fontSize={12} fontFamily="JetBrains Mono" unit=" km/h" />
          <Tooltip
            contentStyle={{
              background: "#1D1D1F",
              border: "1px solid rgba(0,0,0,0.06)",
              borderRadius: 12,
              fontFamily: "JetBrains Mono",
              fontSize: 12,
            }}
            labelFormatter={(t) => `t = ${t}s`}
          />
          <Line type="monotone" dataKey="speed_kmh" stroke="#0066FF" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
