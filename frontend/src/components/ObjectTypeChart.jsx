import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const COLORS = {
  car: "#0066FF",
  truck: "#FF6B00",
  bus: "#E64848",
  motorcycle: "#C24DFF",
  bicycle: "#2FBF71",
  person: "#00B8D9",
  animal: "#8E6BFF",
};

export default function ObjectTypeChart({ countsByType }) {
  const data = Object.entries(countsByType || {}).map(([type, count]) => ({ type, count }));

  return (
    <div className="glass-solid rounded-2xl p-5 shadow-card">
      <h3 className="mb-4 font-display text-base text-ink">Object type distribution</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
          <XAxis dataKey="type" stroke="#8A8A8F" fontSize={12} fontFamily="JetBrains Mono" />
          <YAxis stroke="#8A8A8F" fontSize={12} fontFamily="JetBrains Mono" allowDecimals={false} />
          <Tooltip
            contentStyle={{
              background: "#1D1D1F",
              border: "1px solid rgba(0,0,0,0.06)",
              borderRadius: 12,
              fontFamily: "JetBrains Mono",
              fontSize: 12,
            }}
          />
          <Bar dataKey="count" radius={[6, 6, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.type} fill={COLORS[entry.type] || "#8A8A8F"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
