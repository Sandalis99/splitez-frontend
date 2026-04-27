import { useState } from "react";
import { X } from "lucide-react";
import { Avatar, ModalOverlay, Input } from "./UI";
import { groupsApi, usersApi } from "../api";
import { useAuth } from "../context/AuthContext";

const ICONS = ["👥", "✈️", "🏠", "🍕", "🎬", "🎉", "🏖️", "🚗", "💼", "🎮", "🎵", "🏋️"];

export default function AddGroupModal({ onDone, onClose }) {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("👥");
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  const search = async (q) => {
    setQuery(q);
    if (q.length < 2) return setResults([]);
    setSearching(true);
    try {
      const res = await usersApi.search(q);
      setResults(res.data.filter((u) => u._id !== user._id && !selected.find((s) => s._id === u._id)));
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setSearching(false);
    }
  };

  const addMember = (u) => { setSelected((p) => [...p, u]); setResults([]); setQuery(""); };
  const removeMember = (id) => setSelected((p) => p.filter((u) => u._id !== id));

  const submit = async () => {
    if (!name.trim()) return setError("Group name is required");
    setLoading(true);
    setError("");
    try {
      await groupsApi.create({ name: name.trim(), icon, members: selected.map((u) => u._id) });
      onDone();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create group");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalOverlay onClose={onClose}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0" }}>Create Group</div>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer" }}><X size={20} /></button>
      </div>
      {error && <div style={{ background: "#ef444422", border: "1px solid #ef444444", color: "#ef4444", padding: "10px 14px", borderRadius: 10, fontSize: 13, marginBottom: 14 }}>{error}</div>}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Input label="Group Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Weekend Trip" />
        <div>
          <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 8 }}>Icon</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {ICONS.map((ic) => (
              <button key={ic} onClick={() => setIcon(ic)} style={{ fontSize: 22, background: ic === icon ? "#10b98122" : "#080d1a", border: `2px solid ${ic === icon ? "#10b981" : "#1e2d4a"}`, borderRadius: 8, padding: "6px 10px", cursor: "pointer" }}>
                {ic}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 8 }}>Add Members</label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#10b98122", border: "1px solid #10b98155", borderRadius: 8, padding: "5px 10px", fontSize: 12, color: "#10b981" }}>
              <Avatar user={user} size={18} /> You (always included)
            </div>
            {selected.map((u) => (
              <div key={u._id} style={{ display: "flex", alignItems: "center", gap: 6, background: "#0f1829", border: "1px solid #1e2d4a", borderRadius: 8, padding: "5px 10px", fontSize: 12, color: "#94a3b8" }}>
                <Avatar user={u} size={18} /> {u.name}
                <button onClick={() => removeMember(u._id)} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer", padding: 0, display: "flex" }}><X size={12} /></button>
              </div>
            ))}
          </div>
          <div style={{ position: "relative" }}>
            <input value={query} onChange={(e) => search(e.target.value)} placeholder="Search by name or email..."
              style={{ background: "#080d1a", border: "1px solid #1e2d4a", color: "#e2e8f0", padding: "10px 14px", borderRadius: 10, fontSize: 14, fontFamily: "'DM Sans',sans-serif", outline: "none", width: "100%", boxSizing: "border-box" }} />
            {searching && <div style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 11, color: "#475569" }}>searching...</div>}
          </div>
          {results.length > 0 && (
            <div style={{ background: "#080d1a", border: "1px solid #1e2d4a", borderRadius: 10, marginTop: 6, overflow: "hidden" }}>
              {results.map((u) => (
                <div key={u._id} onClick={() => addMember(u)}
                  style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", cursor: "pointer", borderBottom: "1px solid #111827" }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "#0f1829"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                  <Avatar user={u} size={30} />
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "#e2e8f0" }}>{u.name}</div>
                    <div style={{ fontSize: 11, color: "#475569" }}>{u.email}</div>
                  </div>
                  <div style={{ marginLeft: "auto", fontSize: 11, color: "#10b981" }}>+ Add</div>
                </div>
              ))}
            </div>
          )}
          {query.length >= 2 && results.length === 0 && !searching && (
            <div style={{ fontSize: 12, color: "#475569", marginTop: 8, padding: "8px 12px", background: "#080d1a", border: "1px solid #1e2d4a", borderRadius: 8 }}>
              No users found — make sure they have registered first
            </div>
          )}
        </div>
        <button onClick={submit} disabled={loading} style={{
          background: "linear-gradient(135deg,#10b981,#0891b2)", color: "#fff", border: "none",
          padding: "12px", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer",
          fontFamily: "'DM Sans',sans-serif", opacity: loading ? 0.7 : 1,
        }}>
          {loading ? "Creating..." : `Create Group (${selected.length + 1} members)`}
        </button>
      </div>
    </ModalOverlay>
  );
}