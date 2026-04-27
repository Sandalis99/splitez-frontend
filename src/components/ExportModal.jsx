import { useState } from "react";
import { X, Download } from "lucide-react";
import { ModalOverlay, fmt, CAT_EMOJI } from "./UI";
import { useAuth } from "../context/AuthContext";

export default function ExportModal({ expenses, groups, onClose }) {
  const { user } = useAuth();
  const [format, setFormat] = useState("csv");
  const [groupFilter, setGroupFilter] = useState("all");

  const filtered = groupFilter === "all"
    ? expenses
    : expenses.filter((e) => e.group?._id === groupFilter || e.group === groupFilter);

  function exportCSV() {
    const rows = [
      ["Date", "Description", "Category", "Group", "Total Amount", "Paid By", "Your Share"],
      ...filtered.map((e) => {
        const grp = groups.find((g) => g._id === (e.group?._id || e.group));
        const myS = e.splits?.find((s) => s.user?._id === user._id)?.amount || 0;
        const payer = e.paidBy?.name || "Unknown";
        return [
          new Date(e.date).toLocaleDateString("en-IN"),
          e.description,
          e.category,
          grp?.name || "",
          e.amount,
          payer,
          myS,
        ];
      }),
    ];

    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `splitez-expenses-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportHTML() {
    const totalSpent = filtered.reduce((s, e) => s + (e.splits?.find((sp) => sp.user?._id === user._id)?.amount || 0), 0);

    const rows = filtered.map((e) => {
      const grp = groups.find((g) => g._id === (e.group?._id || e.group));
      const myS = e.splits?.find((s) => s.user?._id === user._id)?.amount || 0;
      const iPaid = e.paidBy?._id === user._id;
      return `
        <tr>
          <td>${new Date(e.date).toLocaleDateString("en-IN")}</td>
          <td>${CAT_EMOJI[e.category] || "💳"} ${e.description}</td>
          <td>${e.category}</td>
          <td>${grp?.name || ""}</td>
          <td style="text-align:right">₹${e.amount.toLocaleString("en-IN")}</td>
          <td>${iPaid ? "You" : e.paidBy?.name || ""}</td>
          <td style="text-align:right; color:${iPaid ? "#10b981" : "#ef4444"}">
            ${iPaid ? "+" : "-"}₹${myS.toLocaleString("en-IN")}
          </td>
        </tr>`;
    }).join("");

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <title>Splitez Export</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 900px; margin: 40px auto; color: #1a1a2e; }
    h1 { color: #10b981; } h2 { color: #475569; font-weight: 400; font-size: 16px; margin-top: 0; }
    .summary { display: flex; gap: 20px; margin: 24px 0; }
    .stat { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px 24px; flex: 1; }
    .stat-label { font-size: 12px; color: #94a3b8; margin-bottom: 4px; }
    .stat-value { font-size: 22px; font-weight: 700; color: #1a1a2e; }
    table { width: 100%; border-collapse: collapse; margin-top: 24px; }
    th { background: #f1f5f9; padding: 12px; text-align: left; font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; }
    td { padding: 12px; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
    tr:hover td { background: #f8fafc; }
    .footer { margin-top: 32px; text-align: center; font-size: 12px; color: #94a3b8; }
  </style>
</head>
<body>
  <h1>⚡ Splitez — Expense Report</h1>
  <h2>Generated on ${new Date().toLocaleDateString("en-IN")} • ${user?.name}</h2>
  <div class="summary">
    <div class="stat"><div class="stat-label">Total Expenses</div><div class="stat-value">${filtered.length}</div></div>
    <div class="stat"><div class="stat-label">Your Total Share</div><div class="stat-value">₹${totalSpent.toLocaleString("en-IN")}</div></div>
    <div class="stat"><div class="stat-label">Period</div><div class="stat-value" style="font-size:14px">${new Date(Math.min(...filtered.map(e => new Date(e.date)))).toLocaleDateString("en-IN")} – ${new Date(Math.max(...filtered.map(e => new Date(e.date)))).toLocaleDateString("en-IN")}</div></div>
  </div>
  <table>
    <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Group</th><th style="text-align:right">Total</th><th>Paid By</th><th style="text-align:right">Your Share</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <div class="footer">Exported from Splitez • splitez.app</div>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `splitez-expenses-${new Date().toISOString().slice(0, 10)}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const handleExport = () => {
    if (format === "csv") exportCSV();
    else exportHTML();
    onClose();
  };

  return (
    <ModalOverlay onClose={onClose}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0" }}>📤 Export Expenses</div>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#475569", cursor: "pointer" }}><X size={20} /></button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div>
          <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 8 }}>Filter by Group</label>
          <select value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)}
            style={{ background: "#080d1a", border: "1px solid #1e2d4a", color: "#e2e8f0", padding: "10px 14px", borderRadius: 10, fontSize: 14, fontFamily: "'DM Sans',sans-serif", outline: "none", width: "100%" }}>
            <option value="all">All Groups ({expenses.length} expenses)</option>
            {groups.map((g) => {
              const count = expenses.filter((e) => e.group?._id === g._id || e.group === g._id).length;
              return <option key={g._id} value={g._id}>{g.icon} {g.name} ({count} expenses)</option>;
            })}
          </select>
        </div>

        <div>
          <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 8 }}>Export Format</label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {[
              { id: "csv", label: "📊 CSV / Excel", desc: "Open in Excel or Google Sheets" },
              { id: "html", label: "📄 PDF Report", desc: "Print-ready expense report" },
            ].map((f) => (
              <div key={f.id} onClick={() => setFormat(f.id)}
                style={{ background: format === f.id ? "#10b98122" : "#080d1a", border: `1px solid ${format === f.id ? "#10b981" : "#1e2d4a"}`, borderRadius: 10, padding: 14, cursor: "pointer", transition: "all .15s" }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>{f.label}</div>
                <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: "#080d1a", border: "1px solid #1a2540", borderRadius: 10, padding: 14 }}>
          <div style={{ fontSize: 12, color: "#475569" }}>
            Exporting <strong style={{ color: "#e2e8f0" }}>{filtered.length} expenses</strong> with a total your share of{" "}
            <strong style={{ color: "#10b981" }}>
              {fmt(filtered.reduce((s, e) => s + (e.splits?.find((sp) => sp.user?._id === user._id)?.amount || 0), 0))}
            </strong>
          </div>
        </div>

        <button onClick={handleExport}
          style={{ background: "linear-gradient(135deg,#10b981,#0891b2)", color: "#fff", border: "none", padding: "13px", borderRadius: 10, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <Download size={16} /> Download {format.toUpperCase()}
        </button>
      </div>
    </ModalOverlay>
  );
}