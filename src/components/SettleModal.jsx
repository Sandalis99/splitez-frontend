import { useState } from "react";
import { X } from "lucide-react";
import { Avatar, ModalOverlay, fmt } from "./UI";
import { settlementsApi } from "../api";

export default function SettleModal({ target, balance, users, onDone, onClose }) {
  const u = users.find((x) => x._id === target);
  const iOwe = balance < 0;
  const [amount, setAmount] = useState(Math.abs(balance || 0));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!amount || amount <= 0) return setError("Enter a valid amount");
    setLoading(true);
    try {
      await settlementsApi.create({ to: target, amount: parseFloat(amount) });
      onDone();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to record settlement");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalOverlay onClose={onClose}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0" }}>Settle Up</div>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer" }}><X size={20} /></button>
      </div>

      {error && <div style={{ background: "#ef444422", border: "1px solid #ef444444", color: "#ef4444", padding: "10px 14px", borderRadius: 10, fontSize: 13, marginBottom: 14 }}>{error}</div>}

      <div style={{ textAlign: "center", padding: "20px 0 28px" }}>
        <Avatar user={u} size={64} />
        <div style={{ marginTop: 12, fontSize: 18, fontWeight: 700, color: "#e2e8f0" }}>{u?.name}</div>
        <div style={{ marginTop: 8, fontSize: 14, color: iOwe ? "#ef4444" : "#10b981", fontWeight: 500 }}>
          {iOwe ? `You owe ${fmt(Math.abs(balance))}` : `They owe you ${fmt(balance)}`}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 20 }}>
        <label style={{ fontSize: 12, color: "#94a3b8" }}>Settlement Amount (₹)</label>
        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
          style={{ background: "#080d1a", border: "1px solid #1e2d4a", color: "#e2e8f0", padding: "11px 14px", borderRadius: 10, fontSize: 15, fontFamily: "'DM Mono',monospace", outline: "none", width: "100%", boxSizing: "border-box" }} />
      </div>

      <button onClick={submit} disabled={loading}
        style={{ width: "100%", background: "linear-gradient(135deg,#10b981,#0891b2)", color: "#fff", border: "none", padding: "13px", borderRadius: 10, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", opacity: loading ? 0.7 : 1 }}>
        💸 {loading ? "Recording..." : "Record Settlement"}
      </button>
    </ModalOverlay>
  );
}