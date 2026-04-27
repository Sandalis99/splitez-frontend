import { useState } from "react";
import { Plus, ChevronRight, Trash2, ArrowLeft, UserPlus, X, Pencil } from "lucide-react";
import { Avatar, StatCard, fmt, CAT_EMOJI } from "../components/UI";
import { expensesApi, groupsApi, usersApi } from "../api";
import { useAuth } from "../context/AuthContext";

export default function GroupsView({ groups, expenses, selectedGroup, setSelectedGroup, onAddExpense, onEditExpense, onRefresh }) {
  const { user } = useAuth();
  const [deleting, setDeleting] = useState(null);
  const [showAddMember, setShowAddMember] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState("");

  const search = async (q) => {
    setQuery(q);
    if (q.length < 2) return setResults([]);
    setSearching(true);
    try {
      const res = await usersApi.search(q);
      const group = groups.find((g) => g._id === selectedGroup);
      const memberIds = group?.members?.map((m) => m._id) || [];
      setResults(res.data.filter((u) => !memberIds.includes(u._id)));
    } catch (err) {
      console.error("Search failed:", err);
    } finally {
      setSearching(false);
    }
  };

  const addMember = async (newUser) => {
    const group = groups.find((g) => g._id === selectedGroup);
    if (!group) return;
    setAdding(true);
    setAddError("");
    try {
      const updatedMembers = [...group.members.map((m) => m._id), newUser._id];
      await groupsApi.update(selectedGroup, { members: updatedMembers });
      onRefresh();
      setResults([]);
      setQuery("");
      setShowAddMember(false);
    } catch (err) {
      setAddError(err.response?.data?.message || "Failed to add member");
    } finally {
      setAdding(false);
    }
  };

  const removeMember = async (memberId) => {
    const group = groups.find((g) => g._id === selectedGroup);
    if (!group) return;
    if (memberId === user._id) return alert("You can't remove yourself!");
    if (!window.confirm("Remove this member from the group?")) return;
    try {
      const updatedMembers = group.members.map((m) => m._id).filter((id) => id !== memberId);
      await groupsApi.update(selectedGroup, { members: updatedMembers });
      onRefresh();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to remove member");
    }
  };

  // ── Group Detail View ──────────────────────────────────────────────────────
  if (selectedGroup) {
    const group = groups.find((g) => g._id === selectedGroup);
    if (!group) return null;

    const gExp = expenses.filter((e) => e.group?._id === selectedGroup || e.group === selectedGroup);
    const total = gExp.reduce((s, e) => s + e.amount, 0);
    const myShare = gExp.reduce((s, e) => s + (e.splits?.find((sp) => sp.user?._id === user._id)?.amount || 0), 0);
    const isCreator = group.createdBy?._id === user._id || group.createdBy === user._id;

    const deleteExpense = async (id) => {
      if (!window.confirm("Delete this expense?")) return;
      setDeleting(id);
      try { await expensesApi.delete(id); onRefresh(); }
      catch (err) { alert(err.response?.data?.message || "Failed to delete"); }
      finally { setDeleting(null); }
    };

    return (
      <div>
        <button onClick={() => { setSelectedGroup(null); setShowAddMember(false); setQuery(""); setResults([]); }}
          style={{ display: "flex", alignItems: "center", gap: 6, background: "transparent", color: "#475569", border: "1px solid #1e2d4a", padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: 13, marginBottom: 20 }}>
          <ArrowLeft size={14} /> Back to Groups
        </button>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, color: "#e2e8f0" }}>{group.icon} {group.name}</h1>
            <div style={{ fontSize: 12, color: "#475569", marginTop: 6 }}>{group.members?.length} members</div>
          </div>
          <button onClick={() => onAddExpense(group._id)}
            style={{ background: "linear-gradient(135deg,#10b981,#0891b2)", color: "#fff", border: "none", padding: "10px 18px", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 600, fontFamily: "'DM Sans',sans-serif", display: "flex", alignItems: "center", gap: 6 }}>
            <Plus size={15} /> Add Expense
          </button>
        </div>

        {/* Stats */}
        <div className="three-col" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
          <StatCard label="Total spent" value={fmt(total)} color="#3b82f6" icon={<span>💳</span>} sub={`${gExp.length} expenses`} />
          <StatCard label="Your share" value={fmt(myShare)} color="#f59e0b" icon={<span>💰</span>} sub="of total spend" />
          <StatCard label="Members" value={group.members?.length} color="#8b5cf6" icon={<span>👥</span>} sub="in this group" />
        </div>

        {/* Members Card */}
        <div style={{ background: "#0f1829", border: "1px solid #1a2540", borderRadius: 16, padding: 20, marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ fontWeight: 600, fontSize: 15, color: "#e2e8f0" }}>Members</span>
            {isCreator && (
              <button onClick={() => { setShowAddMember(!showAddMember); setQuery(""); setResults([]); setAddError(""); }}
                style={{ background: showAddMember ? "transparent" : "linear-gradient(135deg,#10b981,#0891b2)", color: showAddMember ? "#475569" : "#fff", border: showAddMember ? "1px solid #1e2d4a" : "none", padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
                {showAddMember ? <><X size={13} /> Cancel</> : <><UserPlus size={13} /> Add Member</>}
              </button>
            )}
          </div>

          {/* Add Member Search */}
          {showAddMember && (
            <div style={{ background: "#080d1a", border: "1px solid #10b98133", borderRadius: 12, padding: 16, marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: "#10b981", fontWeight: 600, marginBottom: 10 }}>🔍 Search for a user to add</div>
              {addError && <div style={{ background: "#ef444422", border: "1px solid #ef444444", color: "#ef4444", padding: "8px 12px", borderRadius: 8, fontSize: 12, marginBottom: 10 }}>{addError}</div>}
              <div style={{ position: "relative" }}>
                <input value={query} onChange={(e) => search(e.target.value)} placeholder="Type name or email..."
                  autoFocus
                  style={{ background: "#0f1829", border: "1px solid #1e2d4a", color: "#e2e8f0", padding: "10px 14px", borderRadius: 10, fontSize: 14, fontFamily: "'DM Sans',sans-serif", outline: "none", width: "100%", boxSizing: "border-box" }} />
                {searching && <div style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 11, color: "#475569" }}>searching...</div>}
              </div>
              {results.length > 0 && (
                <div style={{ background: "#0f1829", border: "1px solid #1e2d4a", borderRadius: 10, marginTop: 8, overflow: "hidden" }}>
                  {results.map((u) => (
                    <div key={u._id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderBottom: "1px solid #111827", cursor: "pointer" }}
                      onMouseEnter={(e) => e.currentTarget.style.background = "#1a2540"}
                      onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                      <Avatar user={u} size={32} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, fontWeight: 500, color: "#e2e8f0" }}>{u.name}</div>
                        <div style={{ fontSize: 11, color: "#475569" }}>{u.email}</div>
                      </div>
                      <button onClick={() => addMember(u)} disabled={adding}
                        style={{ background: "linear-gradient(135deg,#10b981,#0891b2)", color: "#fff", border: "none", padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: 12, fontWeight: 600, opacity: adding ? 0.7 : 1 }}>
                        {adding ? "Adding..." : "+ Add"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {query.length >= 2 && results.length === 0 && !searching && (
                <div style={{ fontSize: 12, color: "#475569", marginTop: 8, padding: "8px 12px", background: "#0f1829", border: "1px solid #1e2d4a", borderRadius: 8 }}>
                  No users found for "{query}" — make sure they have registered first
                </div>
              )}
            </div>
          )}

          {/* Members List */}
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {group.members?.map((m) => (
              <div key={m._id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid #111827" }}>
                <Avatar user={m} size={36} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "#e2e8f0" }}>
                    {m._id === user._id ? `${m.name} (You)` : m.name}
                  </div>
                  <div style={{ fontSize: 11, color: "#475569" }}>{m.email}</div>
                </div>
                {(group.createdBy?._id === m._id || group.createdBy === m._id) && (
                  <span style={{ fontSize: 10, background: "#10b98122", color: "#10b981", border: "1px solid #10b98133", padding: "2px 8px", borderRadius: 20, fontWeight: 600 }}>Admin</span>
                )}
                {isCreator && m._id !== user._id && (
                  <button onClick={() => removeMember(m._id)}
                    style={{ background: "none", border: "none", color: "#334155", cursor: "pointer", padding: 6 }}
                    onMouseEnter={(e) => e.currentTarget.style.color = "#ef4444"}
                    onMouseLeave={(e) => e.currentTarget.style.color = "#334155"}>
                    <X size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Expenses */}
        <div style={{ background: "#0f1829", border: "1px solid #1a2540", borderRadius: 16, padding: 20 }}>
          <div style={{ fontWeight: 600, fontSize: 15, color: "#e2e8f0", marginBottom: 16 }}>Expenses</div>
          {gExp.length === 0 && (
            <div style={{ color: "#334155", textAlign: "center", padding: 32 }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>💸</div>
              No expenses yet. Add one!
            </div>
          )}
          {[...gExp].sort((a, b) => new Date(b.date) - new Date(a.date)).map((e) => {
            const payer = e.paidBy;
            const myS = e.splits?.find((s) => s.user?._id === user._id)?.amount || 0;
            const iPaid = payer?._id === user._id;
            const canEdit = iPaid || e.createdBy === user._id || e.createdBy?._id === user._id;
            return (
              <div key={e._id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "13px 0", borderBottom: "1px solid #111827" }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "#1a2540", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
                  {CAT_EMOJI[e.category] || "💳"}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "#e2e8f0" }}>{e.description}</div>
                  <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>
                    {iPaid ? "You" : payer?.name} paid {fmt(e.amount)} · {new Date(e.date).toLocaleDateString("en-IN")}
                  </div>
                </div>
                <div style={{ textAlign: "right", marginRight: 8 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: iPaid ? "#10b981" : "#ef4444" }}>
                    {iPaid ? `you lent ${fmt(e.amount - myS)}` : `you owe ${fmt(myS)}`}
                  </div>
                  <div style={{ fontSize: 11, color: "#475569" }}>{e.category}</div>
                </div>
                {/* Edit button */}
                {canEdit && (
                  <button onClick={() => onEditExpense(e)} disabled={deleting === e._id}
                    style={{ background: "none", border: "none", color: "#334155", cursor: "pointer", padding: 6, borderRadius: 6 }}
                    onMouseEnter={(ev) => ev.currentTarget.style.color = "#10b981"}
                    onMouseLeave={(ev) => ev.currentTarget.style.color = "#334155"}>
                    <Pencil size={14} />
                  </button>
                )}
                {/* Delete button */}
                {canEdit && (
                  <button onClick={() => deleteExpense(e._id)} disabled={deleting === e._id}
                    style={{ background: "none", border: "none", color: "#334155", cursor: "pointer", padding: 6, borderRadius: 6 }}
                    onMouseEnter={(ev) => ev.currentTarget.style.color = "#ef4444"}
                    onMouseLeave={(ev) => ev.currentTarget.style.color = "#334155"}>
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Groups List View ───────────────────────────────────────────────────────
  const deleteGroup = async (id) => {
    if (!window.confirm("Delete this group and all its expenses?")) return;
    try { await groupsApi.delete(id); onRefresh(); }
    catch (err) { alert(err.response?.data?.message || "Failed to delete"); }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: "#e2e8f0" }}>Groups</h1>
          <p style={{ color: "#475569", fontSize: 14, marginTop: 4 }}>Manage your shared expenses</p>
        </div>
        <button onClick={() => onAddExpense(null, true)}
          style={{ background: "linear-gradient(135deg,#10b981,#0891b2)", color: "#fff", border: "none", padding: "10px 18px", borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 600, fontFamily: "'DM Sans',sans-serif", display: "flex", alignItems: "center", gap: 6 }}>
          <Plus size={15} /> New Group
        </button>
      </div>

      {groups.length === 0 && (
        <div style={{ textAlign: "center", padding: 60 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>👥</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: "#475569" }}>No groups yet</div>
          <div style={{ fontSize: 13, color: "#334155", marginTop: 6 }}>Create a group to start splitting expenses</div>
        </div>
      )}

      <div className="two-col" style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16 }}>
        {groups.map((g) => {
          const gExp = expenses.filter((e) => e.group?._id === g._id || e.group === g._id);
          const total = gExp.reduce((s, e) => s + e.amount, 0);
          const myShare = gExp.reduce((s, e) => s + (e.splits?.find((sp) => sp.user?._id === user._id)?.amount || 0), 0);
          const isCreator = g.createdBy?._id === user._id || g.createdBy === user._id;

          return (
            <div key={g._id}
              style={{ background: "#0f1829", border: "1px solid #1a2540", borderRadius: 16, padding: 20, cursor: "pointer", transition: "border-color .2s" }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = "#10b98155"}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = "#1a2540"}
              onClick={() => setSelectedGroup(g._id)}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>{g.icon}</div>
                  <div style={{ fontWeight: 700, fontSize: 16, color: "#e2e8f0" }}>{g.name}</div>
                  <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>{g.members?.length} members · {gExp.length} expenses</div>
                </div>
                <div style={{ display: "flex", gap: 6 }} onClick={(e) => e.stopPropagation()}>
                  {isCreator && (
                    <button onClick={() => deleteGroup(g._id)}
                      style={{ background: "none", border: "none", color: "#334155", cursor: "pointer", padding: 6 }}
                      onMouseEnter={(e) => e.currentTarget.style.color = "#ef4444"}
                      onMouseLeave={(e) => e.currentTarget.style.color = "#334155"}>
                      <Trash2 size={14} />
                    </button>
                  )}
                  <ChevronRight size={18} color="#334155" />
                </div>
              </div>
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: "1px solid #1a2540", display: "flex", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontSize: 11, color: "#475569" }}>Total spent</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginTop: 2 }}>{fmt(total)}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 11, color: "#475569" }}>Your share</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: "#f59e0b", marginTop: 2 }}>{fmt(myShare)}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
                {g.members?.slice(0, 5).map((m) => <Avatar key={m._id} user={m} size={26} />)}
                {g.members?.length > 5 && <div style={{ fontSize: 11, color: "#475569", alignSelf: "center" }}>+{g.members.length - 5}</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}