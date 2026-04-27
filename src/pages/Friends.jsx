import { Avatar, fmt } from "../components/UI";
import { useAuth } from "../context/AuthContext";

export default function FriendsView({ balances, users, onSettle }) {
  const { user } = useAuth();
  const friends = users.filter((u) => u._id !== user._id);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#e2e8f0" }}>Friends</h1>
        <p style={{ color: "#475569", fontSize: 14, marginTop: 4 }}>Your balances with everyone</p>
      </div>
      {friends.length === 0 && (
        <div style={{ textAlign: "center", padding: 60 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>👤</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: "#475569" }}>No friends yet</div>
          <div style={{ fontSize: 13, color: "#334155", marginTop: 6 }}>Add people to groups to see them here</div>
        </div>
      )}
      <div className="two-col" style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 14 }}>
        {friends.map((u) => {
          const bal = balances[u._id] || 0;
          return (
            <div key={u._id} style={{ background: "#0f1829", border: "1px solid #1a2540", borderRadius: 16, padding: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <Avatar user={u} size={48} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 16, color: "#e2e8f0" }}>{u.name}</div>
                  <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>{u.email}</div>
                  {bal === 0
                    ? <div style={{ fontSize: 13, color: "#334155", marginTop: 6 }}>All settled up ✓</div>
                    : <div style={{ fontSize: 13, marginTop: 6, color: bal > 0 ? "#10b981" : "#ef4444", fontWeight: 500 }}>
                        {bal > 0 ? `owes you ${fmt(bal)}` : `you owe ${fmt(bal)}`}
                      </div>
                  }
                </div>
              </div>
              {bal !== 0 && (
                <button onClick={() => onSettle(u._id, bal)} style={{
                  width: "100%", marginTop: 16,
                  background: bal < 0 ? "linear-gradient(135deg,#10b981,#0891b2)" : "transparent",
                  color: bal < 0 ? "#fff" : "#475569",
                  border: bal < 0 ? "none" : "1px solid #1e2d4a",
                  padding: "10px", borderRadius: 10, cursor: "pointer",
                  fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600,
                }}>
                  {bal < 0 ? "💸 Settle Up" : "📢 Remind"}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}