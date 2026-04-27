import { useState, useEffect, useCallback } from "react";
import Sidebar from "../components/Sidebar";
import Dashboard from "./Dashboard";
import GroupsView from "./Groups";
import FriendsView from "./Friends";
import ActivityView from "./Activity";
import Settings from "./Settings";
import AddExpenseModal from "../components/AddExpenseModal";
import AddGroupModal from "../components/AddGroupModal";
import SettleModal from "../components/SettleModal";
import EditExpenseModal from "../components/EditExpenseModal";
import ExportModal from "../components/ExportModal";
import { Spinner } from "../components/UI";
import { groupsApi, expensesApi, settlementsApi } from "../api";


export default function AppShell() {
  const [view, setView] = useState("dashboard");
  const [selectedGroup, setSelectedGroup] = useState(null);

  const [groups, setGroups] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [balances, setBalances] = useState({});
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modal, setModal] = useState(null);
  const [expenseGroupId, setExpenseGroupId] = useState(null);
  const [settleTarget, setSettleTarget] = useState(null);
  const [settleBalance, setSettleBalance] = useState(0);
  const [editingExpense, setEditingExpense] = useState(null);

  const fetchAll = useCallback(async () => {
    try {
      const [gRes, eRes, sRes, bRes] = await Promise.all([
        groupsApi.getAll(),
        expensesApi.getAll(),
        settlementsApi.getAll(),
        expensesApi.getBalances(),
      ]);
      setGroups(gRes.data);
      setExpenses(eRes.data);
      setSettlements(sRes.data);
      setBalances(bRes.data);
      const uMap = {};
      gRes.data.forEach((g) => g.members?.forEach((m) => { uMap[m._id] = m; }));
      setUsers(Object.values(uMap));
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  function openSettle(uid, balance) {
    setSettleTarget(uid);
    setSettleBalance(balance);
    setModal("settle");
  }

  function openAddExpense(groupId = null, asGroup = false) {
    if (asGroup) { setModal("group"); return; }
    setExpenseGroupId(groupId);
    setModal("expense");
  }

  function openEditExpense(expense) {
    setEditingExpense(expense);
    setModal("edit");
  }

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#080d1a", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Spinner />
      </div>
    );
  }

  return (
    <>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080d1a; font-family: 'DM Sans', sans-serif; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #1e2d4a; border-radius: 4px; }
        @media (max-width: 768px) {
          .main-content { padding: 80px 16px 24px !important; }
          .stats-grid { grid-template-columns: 1fr !important; }
          .two-col { grid-template-columns: 1fr !important; }
          .three-col { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 480px) {
          .three-col { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <div style={{ display: "flex", height: "100vh", background: "#080d1a", color: "#e2e8f0", overflow: "hidden" }}>
        <Sidebar
          view={view}
          setView={(v) => { setView(v); setSelectedGroup(null); }}
          onAddExpense={() => openAddExpense()}
        />

        <div className="main-content" style={{ flex: 1, overflow: "auto", padding: "28px 32px" }}>
          {view === "dashboard" && (
            <Dashboard
              expenses={expenses} groups={groups} balances={balances} users={users}
              setView={(v) => { setView(v); setSelectedGroup(null); }}
              setSelectedGroup={(id) => { setSelectedGroup(id); setView("groups"); }}
              onSettle={openSettle}
              onExport={() => setModal("export")}
            />
          )}
          {view === "groups" && (
            <GroupsView
              groups={groups} expenses={expenses}
              selectedGroup={selectedGroup} setSelectedGroup={setSelectedGroup}
              onAddExpense={openAddExpense}
              onEditExpense={openEditExpense}
              onRefresh={fetchAll}
            />
          )}
          {view === "friends" && (
            <FriendsView balances={balances} users={users} onSettle={openSettle} />
          )}
          {view === "activity" && (
            <ActivityView
              expenses={expenses} settlements={settlements}
              users={users} groups={groups}
              onExport={() => setModal("export")}
            />
          )}
          {view === "settings" && <Settings />}
        </div>
      </div>

      {/* Modals */}
      {modal === "expense" && groups.length > 0 && (
        <AddExpenseModal
          groups={groups}
          defaultGroupId={expenseGroupId || groups[0]?._id}
          onDone={fetchAll}
          onClose={() => { setModal(null); setExpenseGroupId(null); }}
        />
      )}
      {modal === "expense" && groups.length === 0 && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div style={{ background: "#0f1829", border: "1px solid #1e2d4a", borderRadius: 20, padding: 32, textAlign: "center", maxWidth: 320 }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>👥</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: "#e2e8f0", marginBottom: 8 }}>Create a group first!</div>
            <div style={{ fontSize: 13, color: "#475569", marginBottom: 20 }}>You need at least one group before adding expenses.</div>
            <button onClick={() => setModal("group")} style={{ background: "linear-gradient(135deg,#10b981,#0891b2)", color: "#fff", border: "none", padding: "10px 24px", borderRadius: 10, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", fontSize: 14, fontWeight: 600 }}>
              Create Group
            </button>
          </div>
        </div>
      )}
      {modal === "group" && (
        <AddGroupModal onDone={fetchAll} onClose={() => setModal(null)} />
      )}
      {modal === "settle" && settleTarget && (
        <SettleModal
          target={settleTarget} balance={settleBalance} users={users}
          onDone={fetchAll} onClose={() => { setModal(null); setSettleTarget(null); }}
        />
      )}
      {modal === "edit" && editingExpense && (
        <EditExpenseModal
          expense={editingExpense} groups={groups}
          onDone={fetchAll} onClose={() => { setModal(null); setEditingExpense(null); }}
        />
      )}
      {modal === "export" && (
        <ExportModal
          expenses={expenses} groups={groups}
          onClose={() => setModal(null)}
        />
      )}
    </>
  );
}