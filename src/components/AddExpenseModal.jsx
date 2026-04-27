import { useState, useEffect } from "react";
import { X, Check } from "lucide-react";
import { Avatar, ModalOverlay, Input, Select, CATEGORIES, fmt } from "./UI";
import { expensesApi } from "../api";
import { useAuth } from "../context/AuthContext";

export default function AddExpenseModal({ groups, onDone, onClose, defaultGroupId }) {
  const { user } = useAuth();
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [groupId, setGroupId] = useState(defaultGroupId || groups[0]?._id || "");
  const [paidBy, setPaidBy] = useState(user._id);
  const [splitType, setSplitType] = useState("equal");
  const [customSplits, setCustomSplits] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const group = groups.find((g) => g._id === groupId);
  const members = group?.members || [];

  useEffect(() => {
    const inGroup = members.find((m) => m._id === paidBy);
    if (!inGroup && members.length > 0) setPaidBy(user._id);
  }, [groupId]);

  const equalShare = members.length ? Math.round((parseFloat(amount) || 0) / members.length) : 0;

  async function submit() {
    if (!description.trim()) return setError("Please enter a description");
    if (!amount || parseFloat(amount) <= 0) return setError("Please enter a valid amount");
    if (!groupId) return setError("Please select a group");
    if (members.length === 0) return setError("Group has no members");

    const amt = parseFloat(amount);
    let splits;
    if (splitType === "equal") {
      splits = members.map((m) => ({ user: m._id, amount: equalShare }));
    } else {
      splits = members.map((m) => ({ user: m._id, amount: parseFloat(customSplits[m._id] || 0) }));
      const total = splits.reduce((s, sp) => s + sp.amount, 0);
      if (Math.abs(total - amt) > 1) return setError(`Splits must add up to ₹${amt}`);
    }

    setLoading(true);
    setError("");
    try {
      await expensesApi.create({ description, amount: amt, paidBy, group: groupId, category, splits });
      onDone();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add expense");
    } finally {
      setLoading(false);
    }
  }

  if (groups.length === 0) {
    return (
      <ModalOverlay onClose={onClose}>
        <div style={{ textAlign: "center", padding: "40px 20px" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>👥</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: "#e2e8f0", marginBottom: 8 }}>No groups yet</div>
          <div style={{ fontSize: 13, color: "#475569", marginBottom: 20 }}>Create a group first before adding expenses.</div>
          <button onClick={onClose} style={{ background: "linear-gradient(135deg,#10b981,#0891b2)", color: "#fff", border: "none", padding: "10px 24px", borderRadius: 10, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 600 }}>Got it</button>
        </div>
      </ModalOverlay>
    );
  }

  return (
    <ModalOverlay onClose={onClose}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0" }}>Add Expense</div>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer" }}><X size={20} /></button>
      </div>
      {error && <div style={{ background: "#ef444422", border: "1px solid #ef444444", color: "#ef4444", padding: "10px 14px", borderRadius: 10, fontSize: 13, marginBottom: 14 }}>{error}</div>}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <Input label="Description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What's it for?" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Input label="Amount (₹)" type="number" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" />
          <Select label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Select label="Group" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
            {groups.map((g) => <option key={g._id} value={g._id}>{g.name}</option>)}
          </Select>
          <Select label="Paid by" value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
            {members.map((m) => <option key={m._id} value={m._id}>{m._id === user._id ? "You" : m.name}</option>)}
          </Select>
        </div>
        <div>
          <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 8 }}>Split</label>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            {["equal", "custom"].map((t) => (
              <button key={t} onClick={() => setSplitType(t)} style={{
                background: splitType === t ? "linear-gradient(135deg,#10b981,#0891b2)" : "transparent",
                color: splitType === t ? "#fff" : "#94a3b8",
                border: `1px solid ${splitType === t ? "transparent" : "#1e2d4a"}`,
                padding: "6px 16px", borderRadius: 8, cursor: "pointer",
                fontSize: 13, fontFamily: "'DM Sans',sans-serif", fontWeight: 500,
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
                  <span style={{ fontSize: 13, color: "#94a3b8", width: 70, flexShrink: 0 }}>{m._id === user._id ? "You" : m.name}</span>
                  <input type="number" min="0" placeholder="0" value={customSplits[m._id] || ""}
                    onChange={(e) => setCustomSplits((p) => ({ ...p, [m._id]: e.target.value }))}
                    style={{ flex: 1, background: "#080d1a", border: "1px solid #1e2d4a", color: "#e2e8f0", padding: "8px 12px", borderRadius: 8, fontSize: 13, fontFamily: "'DM Sans',sans-serif", outline: "none" }} />
                </div>
              ))}
              <div style={{ fontSize: 12, color: "#475569" }}>
                Total: {fmt(Object.values(customSplits).reduce((s, v) => s + (parseFloat(v) || 0), 0))} / {fmt(parseFloat(amount) || 0)}
              </div>
            </div>
          )}
        </div>
        <button onClick={submit} disabled={loading} style={{
          background: "linear-gradient(135deg,#10b981,#0891b2)", color: "#fff", border: "none",
          padding: "12px", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer",
          fontFamily: "'DM Sans',sans-serif", opacity: loading ? 0.7 : 1,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6, marginTop: 4,
        }}>
          <Check size={15} /> {loading ? "Adding..." : "Add Expense"}
        </button>
      </div>
    </ModalOverlay>
  );
}