export const CAT_COLORS = {
  Food: "#10b981", Travel: "#3b82f6", Rent: "#f59e0b",
  Utilities: "#8b5cf6", Entertainment: "#ef4444", Shopping: "#ec4899", Other: "#6b7280",
};

export const CAT_EMOJI = {
  Food: "🍕", Travel: "✈️", Rent: "🏠",
  Utilities: "⚡", Entertainment: "🎬", Shopping: "🛍️", Other: "💳",
};

export const CATEGORIES = Object.keys(CAT_COLORS);

export const CURRENCIES = [
  { code: "INR", symbol: "₹", name: "Indian Rupee" },
  { code: "USD", symbol: "$", name: "US Dollar" },
  { code: "EUR", symbol: "€", name: "Euro" },
  { code: "GBP", symbol: "£", name: "British Pound" },
  { code: "JPY", symbol: "¥", name: "Japanese Yen" },
  { code: "AED", symbol: "د.إ", name: "UAE Dirham" },
  { code: "SGD", symbol: "S$", name: "Singapore Dollar" },
  { code: "CAD", symbol: "C$", name: "Canadian Dollar" },
  { code: "AUD", symbol: "A$", name: "Australian Dollar" },
];

export function getCurrencySymbol(code = "INR") {
  return CURRENCIES.find((c) => c.code === code)?.symbol || "₹";
}

export function fmt(n, currency = "INR") {
  const symbol = getCurrencySymbol(currency);
  return symbol + Math.abs(n || 0).toLocaleString("en-IN");
}

export function Avatar({ user, size = 36 }) {
  if (!user) return null;
  const initials = user.initials || user.name?.slice(0, 2).toUpperCase() || "??";
  if (user.avatar) {
    return (
      <img src={user.avatar} alt={user.name}
        style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", border: `2px solid ${user.color || "#10b981"}`, flexShrink: 0 }} />
    );
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: (user.color || "#10b981") + "33",
      border: `2px solid ${user.color || "#10b981"}`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.35, fontWeight: 700, color: user.color || "#10b981",
      flexShrink: 0, fontFamily: "'DM Mono', monospace",
    }}>
      {initials}
    </div>
  );
}

export function StatCard({ label, value, color, icon, sub }) {
  return (
    <div style={{ background: "#0f1829", border: `1px solid ${color}33`, borderRadius: 16, padding: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 12, color: "#475569", marginBottom: 6 }}>{label}</div>
          <div style={{ fontSize: 22, fontWeight: 700, color, fontFamily: "'DM Mono',monospace" }}>{value}</div>
          <div style={{ fontSize: 11, color: "#334155", marginTop: 4 }}>{sub}</div>
        </div>
        <div style={{ background: color + "22", color, padding: 10, borderRadius: 10 }}>{icon}</div>
      </div>
    </div>
  );
}

export function ModalOverlay({ onClose, children }) {
  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,.75)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 100, backdropFilter: "blur(4px)", padding: 16,
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        background: "#0f1829", border: "1px solid #1e2d4a",
        borderRadius: 20, padding: 28, width: "100%", maxWidth: 500,
        maxHeight: "90vh", overflowY: "auto",
      }}>
        {children}
      </div>
    </div>
  );
}

export function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: 48 }}>
      <div style={{
        width: 36, height: 36, border: "3px solid #1e2d4a",
        borderTopColor: "#10b981", borderRadius: "50%",
        animation: "spin 0.7s linear infinite",
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function Input({ label, ...props }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <label style={{ fontSize: 12, color: "#94a3b8" }}>{label}</label>}
      <input style={{
        background: "#080d1a", border: "1px solid #1e2d4a", color: "#e2e8f0",
        padding: "10px 14px", borderRadius: 10, fontSize: 14,
        fontFamily: "'DM Sans',sans-serif", outline: "none", width: "100%", boxSizing: "border-box",
      }} {...props} />
    </div>
  );
}

export function Select({ label, children, ...props }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <label style={{ fontSize: 12, color: "#94a3b8" }}>{label}</label>}
      <select style={{
        background: "#080d1a", border: "1px solid #1e2d4a", color: "#e2e8f0",
        padding: "10px 14px", borderRadius: 10, fontSize: 14,
        fontFamily: "'DM Sans',sans-serif", outline: "none", width: "100%",
      }} {...props}>
        {children}
      </select>
    </div>
  );
}