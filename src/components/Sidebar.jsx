import { useState } from "react";
import { Home, Users, Wallet, BarChart2, LogOut, Plus, Settings, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Avatar } from "./UI";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: <Home size={16} /> },
  { id: "groups", label: "Groups", icon: <Users size={16} /> },
  { id: "friends", label: "Friends", icon: <Wallet size={16} /> },
  { id: "activity", label: "Activity", icon: <BarChart2 size={16} /> },
  { id: "settings", label: "Settings", icon: <Settings size={16} /> },
];

export default function Sidebar({ view, setView, onAddExpense }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <>
      <div style={{ padding: "0 8px 24px", borderBottom: "1px solid #1a2540", marginBottom: 16 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: "#10b981", letterSpacing: -0.5 }}>⚡ splitez</div>
        <div style={{ fontSize: 11, color: "#334155", marginTop: 2 }}>smart expense splitting</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 8px 20px", borderBottom: "1px solid #1a2540", marginBottom: 16 }}>
        <Avatar user={user} size={36} />
        <div style={{ overflow: "hidden" }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.name}</div>
          <div style={{ fontSize: 11, color: "#475569", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user?.email}</div>
        </div>
      </div>
      {NAV.map((item) => (
        <div key={item.id}
          onClick={() => { setView(item.id); setMobileOpen(false); }}
          style={{
            display: "flex", alignItems: "center", gap: 10, padding: "10px 14px",
            borderRadius: 10, cursor: "pointer", marginBottom: 2, fontSize: 14, fontWeight: 500,
            transition: "all .15s",
            ...(view === item.id
              ? { background: "linear-gradient(135deg,#10b98122,#0891b222)", color: "#10b981", border: "1px solid #10b98133" }
              : { color: "#64748b", border: "1px solid transparent" }),
          }}
          onMouseEnter={(e) => { if (view !== item.id) { e.currentTarget.style.background = "#0f1829"; e.currentTarget.style.color = "#94a3b8"; }}}
          onMouseLeave={(e) => { if (view !== item.id) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#64748b"; }}}>
          {item.icon} {item.label}
        </div>
      ))}
      <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: 8 }}>
        <button onClick={() => { onAddExpense(); setMobileOpen(false); }}
          style={{ background: "linear-gradient(135deg,#10b981,#0891b2)", color: "#fff", border: "none", padding: "10px", borderRadius: 10, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontWeight: 600, fontSize: 14, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, width: "100%" }}>
          <Plus size={15} /> Add Expense
        </button>
        <button onClick={logout}
          style={{ background: "transparent", color: "#475569", border: "1px solid #1e2d4a", padding: "8px", borderRadius: 10, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, width: "100%", transition: "all .15s" }}
          onMouseEnter={(e) => { e.currentTarget.style.color = "#ef4444"; e.currentTarget.style.borderColor = "#ef444444"; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = "#475569"; e.currentTarget.style.borderColor = "#1e2d4a"; }}>
          <LogOut size={14} /> Sign Out
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div style={{ display: "none", position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, background: "#0a0f1e", borderBottom: "1px solid #1a2540", padding: "12px 16px", alignItems: "center", justifyContent: "space-between" }} className="mobile-bar">
        <div style={{ fontSize: 18, fontWeight: 700, color: "#10b981" }}>⚡ splitez</div>
        <button onClick={() => setMobileOpen(true)} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>
          <Menu size={22} />
        </button>
      </div>

      {/* Desktop sidebar */}
      <div style={{ width: 220, background: "#0a0f1e", borderRight: "1px solid #1a2540", display: "flex", flexDirection: "column", padding: "24px 12px", flexShrink: 0, height: "100vh", position: "sticky", top: 0 }} className="desktop-sidebar">
        {navContent}
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 200, display: "flex" }}>
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,.6)" }} onClick={() => setMobileOpen(false)} />
          <div style={{ position: "relative", width: 260, background: "#0a0f1e", borderRight: "1px solid #1a2540", display: "flex", flexDirection: "column", padding: "24px 12px", zIndex: 201, height: "100vh" }}>
            <button onClick={() => setMobileOpen(false)} style={{ position: "absolute", top: 16, right: 16, background: "none", border: "none", color: "#475569", cursor: "pointer" }}>
              <X size={20} />
            </button>
            {navContent}
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-sidebar { display: none !important; }
          .mobile-bar { display: flex !important; }
        }
      `}</style>
    </>
  );
}