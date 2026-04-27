import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { CAT_COLORS, CAT_EMOJI, fmt } from "../components/UI";
import { useAuth } from "../context/AuthContext";

export default function ActivityView({ expenses, settlements, users, groups }) {
  const { user } = useAuth();

  const monthlyData = useMemo(() => {
    const map = {};
    expenses.forEach((e) => {
      const m = new Date(e.date).toISOString().slice(0, 7);
      const myS = e.splits?.find((s) => s.user?._id === user._id)?.amount || 0;
      map[m] = (map[m] || 0) + myS;
    });
    return Object.entries(map).sort().map(([m, v]) => ({ month: m.slice(5) + "/" + m.slice(2, 4), amount: v }));
  }, [expenses, user._id]);

  const catData = useMemo(() => {
    const map = {};
    expenses.forEach((e) => {
      const myS = e.splits?.find((s) => s.user?._id === user._id)?.amount || 0;
      if (myS > 0) map[e.category] = (map[e.category] || 0) + myS;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [expenses, user._id]);

  const allActivity = useMemo(() => [
    ...expenses.map((e) => ({ ...e, _type: "expense" })),
    ...settlements.map((s) => ({ ...s, _type: "settlement" })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date)), [expenses, settlements]);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#e2e8f0" }}>Activity & Charts</h1>
        <p style={{ color: "#475569", fontSize: 14, marginTop: 4 }}>Your spending breakdown</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 20, marginBottom: 20 }}>
        <div style={{ background: "#0f1829", border: "1px solid #1a2540", borderRadius: 16, padding: 20 }}>
          <div style={{ fontWeight: 600, fontSize: 15, color: "#e2e8f0", marginBottom: 20 }}>Monthly Spending</div>
          {monthlyData.length === 0
            ? <div style={{ color: "#334155", textAlign: "center", padding: 32 }}>No data yet</div>
            : <ResponsiveContainer width="100%" height={200}>
                <BarChart data={monthlyData} barSize={28}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a2540" />
                  <XAxis dataKey="month" tick={{ fill: "#475569", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => "₹" + v / 1000 + "k"} />
                  <Tooltip contentStyle={{ background: "#0f1829", border: "1px solid #1e2d4a", borderRadius: 10, color: "#e2e8f0", fontSize: 13 }} formatter={(v) => [fmt(v), "Your share"]} />
                  <Bar dataKey="amount" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
          }
        </div>
        <div style={{ background: "#0f1829", border: "1px solid #1a2540", borderRadius: 16, padding: 20 }}>
          <div style={{ fontWeight: 600, fontSize: 15, color: "#e2e8f0", marginBottom: 16 }}>By Category</div>
          {catData.length === 0
            ? <div style={{ color: "#334155", textAlign: "center", padding: 32 }}>No data yet</div>
            : <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={catData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {catData.map((entry) => <Cell key={entry.name} fill={CAT_COLORS[entry.name] || "#6b7280"} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#0f1829", border: "1px solid #1e2d4a", borderRadius: 10, color: "#e2e8f0", fontSize: 13 }} formatter={(v) => [fmt(v)]} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
                </PieChart>
              </ResponsiveContainer>
          }
        </div>
      </div>

      <div style={{ background: "#0f1829", border: "1px solid #1a2540", borderRadius: 16, padding: 20 }}>
        <div style={{ fontWeight: 600, fontSize: 15, color: "#e2e8f0", marginBottom: 16 }}>Full History</div>
        {allActivity.length === 0 && <div style={{ color: "#334155", textAlign: "center", padding: 24 }}>No activity yet</div>}
        {allActivity.map((item) => {
          if (item._type === "expense") {
            const payer = item.paidBy;
            const grp = groups.find((g) => g._id === (item.group?._id || item.group));
            const myS = item.splits?.find((s) => s.user?._id === user._id)?.amount || 0;
            const iPaid = payer?._id === user._id;
            return (
              <div key={item._id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #111827" }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "#1a2540", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{CAT_EMOJI[item.category] || "💳"}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "#e2e8f0" }}>{item.description}</div>
                  <div style={{ fontSize: 11, color: "#475569" }}>{grp?.name} · {iPaid ? "You" : payer?.name} paid · {new Date(item.date).toLocaleDateString("en-IN")}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: iPaid ? "#10b981" : "#ef4444" }}>{iPaid ? "+" : "-"}{fmt(myS)}</div>
                  <div style={{ fontSize: 11, color: "#475569" }}>Total: {fmt(item.amount)}</div>
                </div>
              </div>
            );
          }
          const fromU = item.from;
          const toU = item.to;
          const iSent = fromU?._id === user._id || fromU === user._id;
          return (
            <div key={item._id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #111827" }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "#10b98122", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>💸</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: "#e2e8f0" }}>{iSent ? "You" : (fromU?.name || "Someone")} settled with {!iSent ? "you" : (toU?.name || "Someone")}</div>
                <div style={{ fontSize: 11, color: "#475569" }}>Settlement · {new Date(item.date).toLocaleDateString("en-IN")}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#10b981" }}>{fmt(item.amount)}</div>
                <div style={{ fontSize: 11, color: "#10b98188" }}>settled</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}