import { useState } from "react";
import { X, Check } from "lucide-react";
import { Avatar, ModalOverlay, Input, Select, CATEGORIES, fmt } from "./UI";
import { expensesApi } from "../api";
import { useAuth } from "../context/AuthContext";

export default function EditExpenseModal({ expense, groups, onDone, onClose }) {
  const { user } = useAuth();
  const [description, setDescription] = useState(expense.description);
  const [amount, setAmount] = useState(expense.amount);
  const [category, setCategory] = useState(expense.category);
  const [paidBy, setPaidBy] = useState(expense.paidBy?._id || expense.paidBy);
  const [splitType, setSplitType] = useState("equal");
  const [customSplits, setCustomSplits] = useState(
    Object.fromEntries(expense.splits?.map((s) => [s.user?._id || s.user, s.amount]) || [])
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const group = groups.find((g) => g._id === (expense.group?._id || expense.group));
  const members = group?.members || [];
  const equalShare = members.length ? Math.round((parseFloat(amount) || 0) / members.length) : 0;

  async function submit() {
    if (!description.trim()) return setError("Description is required");
    if (!amount || parseFloat(amount) <= 0) return setError("Enter a valid amount");

    const amt = parseFloat(amount);
    let splits;
    if (splitType === "equal") {
      splits = members.map((m) => ({ user: m._id, amount: equalShare }));
    } else {
      splits = members.map((m) => ({ user: m._id, amount: parseFloat(customSplits[m._id] || 0) }));
      const total = splits.reduce((s, sp) => s + sp.amount, 0);
      if (Math.abs(total - amt) > 1) return setError(`Splits must add up to ${fmt(amt)}`);
    }

    setLoading(true);
    setError("");
    try {
      await expensesApi.update(expense._id, { description, amount: amt, paidBy, category, splits });
      onDone();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update expense");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ModalOverlay onClose={onClose}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0" }}>✏️ Edit Expense</div>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer" }}><X size={20} /></button>
      </div>

      {error && <div style={{ background: "#ef444422", border: "1px solid #ef444444", color: "#ef4444", padding: "10px 14px", borderRadius: 10, fontSize: 13, marginBottom: 14 }}>{error}</div>}

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What's it for?" />

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Input label="Amount" type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </div>

        <Select label="Paid by" value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
          {members.map((m) => <option key={m._id} value={m._id}>{m._id === user._id ? "You" : m.name}</option>)}
        </Select>

        <div>
          <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 8 }}>Split</label>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            {["equal", "custom"].map((t) => (
              <button key={t} onClick={() => setSplitType(t)} style={{
                background: splitType === t ? "linear-gradient(135deg,#10b981,#0891b2)" : "transparent",
                color: splitType === t ? "#fff" : "#94a3b8",
                border: `1px solid ${splitType === t ? "transparent" : "#1e2d4a"}`,
                padding: "6px 16px", borderRadius: 8, cursor: "pointer",
                fontSize: 13, fontFamily: "'DM Sans',sans-serif",
              }}>
                {t === "equal" ? "Equal" : "Custom"}
              </button>
            ))}
          </div>

          {splitType === "equal" ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {members.map((m) => (
                <div key={m._id} style={{ display: "flex", alignItems: "center", gap: 6, background: "#080d1a", border: "1px solid #1e2d4a", borderRadius: 8, padding: "6px 10px", fontSize: 12, color: "#94a3b8" }}>
                  <Avatar user={m} size={20} />
                  {m._id === user._id ? "You" : m.name}: {fmt(equalShare)}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {members.map((m) => (
                <div key={m._id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Avatar user={m} size={24} />
                  <span style={{ fontSize: 13, color: "#94a3b8", width: 70, flexShrink: 0 }}>
                    {m._id === user._id ? "You" : m.name}
                  </span>
                  <input type="number" min="0" value={customSplits[m._id] || ""}
                    onChange={(e) => setCustomSplits((p) => ({ ...p, [m._id]: e.target.value }))}
                    style={{ flex: 1, background: "#080d1a", border: "1px solid #1e2d4a", color: "#e2e8f0", padding: "8px 12px", borderRadius: 8, fontSize: 13, fontFamily: "'DM Sans',sans-serif", outline: "none" }} />
                </div>
              ))}
            </div>
          )}
        </div>

        <button onClick={submit} disabled={loading} style={{
          background: "linear-gradient(135deg,#10b981,#0891b2)", color: "#fff", border: "none",
          padding: "12px", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer",
          fontFamily: "'DM Sans',sans-serif", opacity: loading ? 0.7 : 1,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        }}>
          <Check size={15} /> {loading ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </ModalOverlay>
  );
}