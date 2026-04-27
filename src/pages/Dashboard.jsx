import { ArrowUpRight, ArrowDownRight, TrendingUp, Download } from "lucide-react";
import { Avatar, StatCard, fmt, CAT_EMOJI } from "../components/UI";
import { useAuth } from "../context/AuthContext";

export default function Dashboard({ expenses, groups, balances, users, setView, setSelectedGroup, onSettle, onExport }) {
  const { user } = useAuth();

  const totalOwed = Object.values(balances).reduce((a, v) => (v > 0 ? a + v : a), 0);
  const totalOwe = Object.values(balances).reduce((a, v) => (v < 0 ? a + Math.abs(v) : a), 0);
  const net = totalOwed - totalOwe;
  const recent = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6);

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: -0.5, color: "#e2e8f0" }}>
            Good day, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p style={{ color: "#475569", marginTop: 4, fontSize: 14 }}>Here's your financial snapshot</p>
        </div>
        <button onClick={onExport}
          style={{ background: "transparent", color: "#475569", border: "1px solid #1e2d4a", padding: "8px 16px", borderRadius: 10, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: 13, display: "flex", alignItems: "center", gap: 6, transition: "all .15s" }}
          onMouseEnter={(e) => { e.currentTarget.style.color = "#10b981"; e.currentTarget.style.borderColor = "#10b98133"; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = "#475569"; e.currentTarget.style.borderColor = "#1e2d4a"; }}>
          <Download size={14} /> Export
        </button>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 28 }}>
        <StatCard label="You are owed" value={fmt(totalOwed)} color="#10b981" icon={<ArrowUpRight size={18} />} sub={`from ${Object.values(balances).filter((v) => v > 0).length} people`} />
        <StatCard label="You owe" value={fmt(totalOwe)} color="#ef4444" icon={<ArrowDownRight size={18} />} sub={`to ${Object.values(balances).filter((v) => v < 0).length} people`} />
        <StatCard label="Net balance" value={fmt(net)} color={net >= 0 ? "#10b981" : "#ef4444"} icon={<TrendingUp size={18} />} sub={net >= 0 ? "you're ahead 🎉" : "settle up soon"} />
      </div>

      <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: 20 }}>
        {/* Recent Expenses */}
        <div style={{ background: "#0f1829", border: "1px solid #1a2540", borderRadius: 16, padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ fontWeight: 600, fontSize: 15, color: "#e2e8f0" }}>Recent Expenses</span>
            <button onClick={() => setView("activity")}
              style={{ background: "transparent", color: "#475569", border: "1px solid #1e2d4a", padding: "5px 12px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontFamily: "'DM Sans',sans-serif" }}>
              View all
            </button>
          </div>
          {recent.length === 0 && (
            <div style={{ color: "#334155", textAlign: "center", padding: 32, fontSize: 14 }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>💸</div>
              No expenses yet
            </div>
          )}
          {recent.map((e) => {
            const payer = e.paidBy;
            const myS = e.splits?.find((s) => s.user?._id === user._id)?.amount || 0;
            const iPaid = payer?._id === user._id;
            return (
              <div key={e._id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: "1px solid #111827" }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "#1a2540", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
                  {CAT_EMOJI[e.category] || "💳"}
                </div>
                <div style={{ flex: 1, overflow: "hidden" }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "#e2e8f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e.description}</div>
                  <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>
                    {iPaid ? "You" : payer?.name} paid · {new Date(e.date).toLocaleDateString("en-IN")}
                  </div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: iPaid ? "#10b981" : "#ef4444" }}>
                    {iPaid ? "+" : "-"}{fmt(myS)}
                  </div>
                  <div style={{ fontSize: 11, color: "#475569" }}>{e.category}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Friend Balances */}
        <div style={{ background: "#0f1829", border: "1px solid #1a2540", borderRadius: 16, padding: 20 }}>
          <div style={{ fontWeight: 600, fontSize: 15, color: "#e2e8f0", marginBottom: 16 }}>Friend Balances</div>
          {Object.entries(balances).filter(([, v]) => Math.abs(v) > 0).length === 0 && (
            <div style={{ color: "#334155", textAlign: "center", padding: 24, fontSize: 13 }}>All settled up ✓</div>
          )}
          {Object.entries(balances).filter(([, v]) => Math.abs(v) > 0).slice(0, 6).map(([uid, bal]) => {
            const u = users.find((x) => x._id === uid);
            if (!u) return null;
            return (
              <div key={uid} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #1a2540" }}>
                <Avatar user={u} size={32} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "#e2e8f0" }}>{u.name}</div>
                  <div style={{ fontSize: 11, color: bal > 0 ? "#10b981" : "#ef4444" }}>
                    {bal > 0 ? "owes you" : "you owe"} {fmt(bal)}
                  </div>
                </div>
                {bal < 0 && (
                  <button onClick={() => onSettle(uid, bal)}
                    style={{ background: "transparent", color: "#10b981", border: "1px solid #10b98133", padding: "4px 10px", borderRadius: 6, cursor: "pointer", fontSize: 11, fontFamily: "'DM Sans',sans-serif" }}>
                    Settle
                  </button>
                )}
              </div>
            );
          })}
          <button onClick={() => setView("friends")}
            style={{ width: "100%", marginTop: 14, background: "transparent", color: "#475569", border: "1px solid #1e2d4a", padding: "8px", borderRadius: 8, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: 13 }}>
            See all friends →
          </button>
        </div>
      </div>

      {/* Groups */}
      <div style={{ background: "#0f1829", border: "1px solid #1a2540", borderRadius: 16, padding: 20, marginTop: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <span style={{ fontWeight: 600, fontSize: 15, color: "#e2e8f0" }}>Your Groups</span>
          <button onClick={() => setView("groups")}
            style={{ background: "transparent", color: "#475569", border: "1px solid #1e2d4a", padding: "5px 12px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontFamily: "'DM Sans',sans-serif" }}>
            Manage
          </button>
        </div>
        {groups.length === 0 && (
          <div style={{ color: "#334155", textAlign: "center", padding: 24, fontSize: 13 }}>No groups yet — create one to start!</div>
        )}
        <div className="three-col" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {groups.slice(0, 3).map((g) => (
            <div key={g._id}
              onClick={() => { setView("groups"); setSelectedGroup(g._id); }}
              style={{ background: "#080d1a", border: "1px solid #1a2540", borderRadius: 12, padding: 16, cursor: "pointer", transition: "border-color .2s" }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = "#10b98155"}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = "#1a2540"}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{g.icon}</div>
              <div style={{ fontWeight: 600, fontSize: 14, color: "#e2e8f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{g.name}</div>
              <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>{g.members?.length} members</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}