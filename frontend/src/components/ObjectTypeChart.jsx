import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const COLORS = {
  car: "#00D9FF",
  truck: "#FF9F1C",
  bus: "#E74C3C",
  motorcycle: "#FF57BB",
  bicycle: "#90EE90",
  person: "#7CF5FF",
  animal: "#B469FF",
};

export default function ObjectTypeChart({ countsByType }) {
  const data = Object.entries(countsByType || {}).map(([type, count]) => ({ type, count }));

  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="mb-4 font-display text-base text-ink-100">Object type distribution</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
          <XAxis dataKey="type" stroke="#5B6576" fontSize={12} fontFamily="JetBrains Mono" />
          <YAxis stroke="#5B6576" fontSize={12} fontFamily="JetBrains Mono" allowDecimals={false} />
          <Tooltip
            contentStyle={{
              background: "#0A0E14",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 12,
              fontFamily: "JetBrains Mono",
              fontSize: 12,
            }}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.type} fill={COLORS[entry.type] || "#8B98A8"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
