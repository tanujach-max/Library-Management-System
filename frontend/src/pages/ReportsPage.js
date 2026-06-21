// frontend/src/pages/ReportsPage.js
import { useEffect, useState, useCallback } from "react";
import axios from "axios";

const TABS = [
  { key: "books",       label: "📚 Book Inventory" },
  { key: "users",       label: "👥 User Activity" },
  { key: "borrows",     label: "📖 Issue & Return" },
  { key: "overdue",     label: "⚠️ Overdue & Fines" },
  { key: "popular",     label: "🔥 Popular Books" },
  { key: "categories",  label: "🏷️ Category-wise" },
  { key: "memberships", label: "💎 Subscriptions" },
];

// Shared palette
const C = {
  red:    { color: "#c0392b", bg: "#fee2e2", border: "#fca5a5" },
  amber:  { color: "#d97706", bg: "#fef3c7", border: "#fcd34d" },
  green:  { color: "#059669", bg: "#d1fae5", border: "#6ee7b7" },
  blue:   { color: "#2563eb", bg: "#dbeafe", border: "#93c5fd" },
  purple: { color: "#7c3aed", bg: "#ede9fe", border: "#c4b5fd" },
  slate:  { color: "#475569", bg: "#f1f5f9", border: "#cbd5e1" },
};

export default function ReportsPage() {
  const token = localStorage.getItem("token");
  const [summary, setSummary] = useState(null);
  const [tab, setTab]         = useState("books");
  const [data, setData]       = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch]   = useState("");

  const fetchSummary = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/reports/summary", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSummary(res.data);
    } catch {}
  }, [token]);

  const fetchTab = useCallback(async (t) => {
    setLoading(true); setSearch("");
    try {
      // books tab: try /api/reports/books first, fall back to /api/books
      if (t === "books") {
        try {
          const res = await axios.get("http://localhost:5000/api/reports/books", {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.data && res.data.length > 0) { setData(res.data); return; }
        } catch {}
        // fallback
        const res = await axios.get("http://localhost:5000/api/books", {
          headers: { Authorization: `Bearer ${token}` },
        });
        // normalise field names from /api/books → report shape
        setData(res.data.map((b) => ({
          id:               b.id,
          title:            b.title,
          author:           b.author,
          category:         b.category || "—",
          total_copies:     b.total_copies ?? b.copies ?? "—",
          available_copies: b.available_copies ?? "—",
          issued_out:       b.issued_out ?? (b.total_copies - b.available_copies) ?? "—",
          isbn:             b.isbn || "—",
          language:         b.language || "—",
        })));
        return;
      }
      const res = await axios.get(`http://localhost:5000/api/reports/${t}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setData(res.data);
    } catch { setData([]); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { fetchSummary(); }, [fetchSummary]);
  useEffect(() => { fetchTab(tab); }, [tab, fetchTab]);

  const exportCSV = () => {
    if (!data.length) return;
    const keys = Object.keys(data[0]);
    const csv  = [keys.join(","), ...data.map((r) => keys.map((k) => `"${r[k] ?? ""}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = `${tab}-report.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ fontFamily: "'Outfit', 'Segoe UI', sans-serif" }}>

      {/* ── PAGE HEADER ── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "14px", marginBottom: "26px" }}>
        <div>
          <h1 style={titleStyle}>Reports</h1>
          <p style={{ color: "#64748b", fontSize: "13px", margin: "4px 0 0" }}>
            Comprehensive library analytics & exports
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={() => { fetchSummary(); fetchTab(tab); }}
            style={outlineBtn}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#f0fdf4"; e.currentTarget.style.borderColor = "#6ee7b7"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
          >
            🔄 Refresh
          </button>
          <button
            onClick={exportCSV}
            style={exportBtn}
            onMouseEnter={(e) => e.currentTarget.style.boxShadow = "0 6px 22px rgba(192,57,43,0.4)"}
            onMouseLeave={(e) => e.currentTarget.style.boxShadow = "0 3px 14px rgba(192,57,43,0.25)"}
          >
            ⬇ Export CSV
          </button>
        </div>
      </div>

      {/* ── SUMMARY CARDS ── */}
      {summary && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: "12px", marginBottom: "26px" }}>
          <SCard label="Total Titles"  value={summary.totalBooks}      p={C.green}  emoji="📚" />
          <SCard label="Total Copies"  value={summary.totalCopies}     p={C.green}  emoji="📋" />
          <SCard label="Available"     value={summary.availableCopies} p={C.green}  emoji="✅" />
          <SCard label="Issued Out"    value={summary.issuedOut}       p={C.amber}  emoji="📤" />
          <SCard label="Members"       value={summary.totalUsers}      p={C.blue}   emoji="👥" />
          <SCard label="Active Plans"  value={summary.totalMembers}    p={C.purple} emoji="💎" />
          <SCard label="Overdue"       value={summary.overdueBooks}    p={C.red}    emoji="⚠️" />
          <SCard label="Pending Req."  value={summary.pendingRequests} p={C.amber}  emoji="📬" />
          <SCard label="Total Fines"   value={`₹${Number(summary.totalFines).toFixed(0)}`} p={C.red} emoji="💰" />
          <SCard label="Low Stock"     value={summary.lowStockBooks}   p={C.amber}  emoji="📦" />
        </div>
      )}

      {/* ── TAB BAR ── */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "18px" }}>
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: "8px 16px", border: "none", borderRadius: "9px",
              cursor: "pointer", fontSize: "13px", fontFamily: "inherit",
              fontWeight: tab === t.key ? "700" : "500",
              background: tab === t.key ? "linear-gradient(135deg, #c0392b, #922b21)" : "#ffffff",
              color:      tab === t.key ? "#ffffff" : "#64748b",
              border:     tab === t.key ? "1px solid #c0392b" : "1px solid #e2e8f0",
              boxShadow:  tab === t.key ? "0 3px 10px rgba(192,57,43,0.2)" : "none",
              transition: "all 0.15s",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* ── SEARCH ── */}
      <div style={{ position: "relative", marginBottom: "16px", maxWidth: "380px" }}>
        <svg style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", width: "15px", height: "15px", color: "#94a3b8", pointerEvents: "none" }}
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          placeholder="Search in this report..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: "100%", padding: "10px 14px 10px 38px",
            background: "#ffffff", border: "1px solid #e2e8f0",
            borderRadius: "9px", color: "#1e293b", fontSize: "13px",
            outline: "none", boxSizing: "border-box", fontFamily: "inherit",
            transition: "border-color 0.15s",
          }}
          onFocus={(e) => e.target.style.borderColor = "#fca5a5"}
          onBlur={(e)  => e.target.style.borderColor = "#e2e8f0"}
        />
      </div>

      {/* ── TABLE ── */}
      {loading ? (
        <div style={emptyBox}>
          <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>Loading report…</p>
        </div>
      ) : (
        <TableView tab={tab} data={data} search={search} />
      )}
    </div>
  );
}

/* ── TABLE RENDERER ── */
function TableView({ tab, data, search }) {
  const s = search.toLowerCase();
  const filtered = data.filter((row) =>
    Object.values(row).some((v) => String(v).toLowerCase().includes(s))
  );

  if (!filtered.length) return (
    <div style={emptyBox}>
      <div style={{ fontSize: "36px", marginBottom: "10px" }}>📭</div>
      <p style={{ color: "#475569", fontWeight: "600", margin: "0 0 4px" }}>No records found</p>
      <p style={{ color: "#94a3b8", fontSize: "13px", margin: 0 }}>Try adjusting your search.</p>
    </div>
  );

  if (tab === "books") return (
    <TableWrap>
      <Thead cols={["ID","Title","Author","Category","Copies","Available","Issued","ISBN","Language"]} />
      <tbody>
        {filtered.map((r) => (
          <Trow key={r.id}>
            <Td muted>{r.id}</Td>
            <Td bold>{r.title}</Td>
            <Td>{r.author}</Td>
            <Td><Pill text={r.category} p={C.blue} /></Td>
            <Td>{r.total_copies}</Td>
            <Td><span style={{ color: r.available_copies > 0 ? "#059669" : "#dc2626", fontWeight: "700" }}>{r.available_copies}</span></Td>
            <Td><span style={{ color: r.issued_out > 0 ? "#d97706" : "#64748b" }}>{r.issued_out}</span></Td>
            <Td muted>{r.isbn || "—"}</Td>
            <Td>{r.language || "—"}</Td>
          </Trow>
        ))}
      </tbody>
    </TableWrap>
  );

  if (tab === "users") return (
    <TableWrap>
      <Thead cols={["#","Email","Name","Role","Status","Plan","Total Borrows","Active","Overdue"]} />
      <tbody>
        {filtered.map((r, i) => (
          <Trow key={r.id}>
            <Td muted>{i + 1}</Td>
            <Td bold>{r.email}</Td>
            <Td>{r.full_name || "—"}</Td>
            <Td><Pill text={r.role} p={r.role === "admin" ? C.red : r.role === "librarian" ? C.blue : C.green} /></Td>
            <Td><Pill text={r.isActive ? "Active" : "Blocked"} p={r.isActive ? C.green : C.red} /></Td>
            <Td><Pill text={r.plan_type || "None"} p={C.slate} /></Td>
            <Td><span style={{ color: "#059669", fontWeight: "700" }}>{r.total_borrows}</span></Td>
            <Td><span style={{ color: "#d97706" }}>{r.active_borrows}</span></Td>
            <Td><span style={{ color: r.overdue_count > 0 ? "#dc2626" : "#64748b", fontWeight: r.overdue_count > 0 ? "700" : "400" }}>{r.overdue_count}</span></Td>
          </Trow>
        ))}
      </tbody>
    </TableWrap>
  );

  if (tab === "borrows") return (
    <TableWrap>
      <Thead cols={["#","User","Book","Author","Borrowed","Due","Returned","Status","Renewals","Fine"]} />
      <tbody>
        {filtered.map((r, i) => {
          const isOverdue = r.status === "borrowed" && new Date(r.due_date) < new Date();
          return (
            <Trow key={r.id} highlight={isOverdue}>
              <Td muted>{i + 1}</Td>
              <Td bold>{r.user_email}</Td>
              <Td><span style={{ color: "#1e293b", fontWeight: "600" }}>{r.book_title}</span></Td>
              <Td>{r.author}</Td>
              <Td>{r.borrow_date ? new Date(r.borrow_date).toLocaleDateString() : "—"}</Td>
              <Td><span style={{ color: isOverdue ? "#dc2626" : "#64748b", fontWeight: isOverdue ? "700" : "400" }}>{r.due_date ? new Date(r.due_date).toLocaleDateString() : "—"}</span></Td>
              <Td>{r.return_date ? new Date(r.return_date).toLocaleDateString() : "—"}</Td>
              <Td><Pill text={r.status} p={r.status === "returned" ? C.green : isOverdue ? C.red : C.amber} /></Td>
              <Td muted>{r.renewal_count || 0}</Td>
              <Td><span style={{ color: r.overdue_fine > 0 ? "#dc2626" : "#64748b", fontWeight: "700" }}>{r.overdue_fine > 0 ? `₹${r.overdue_fine}` : "—"}</span></Td>
            </Trow>
          );
        })}
      </tbody>
    </TableWrap>
  );

  if (tab === "overdue") return (
    <TableWrap>
      <Thead cols={["#","User","Book","Author","Borrowed","Due","Days Overdue","Fine"]} />
      <tbody>
        {filtered.map((r, i) => (
          <Trow key={r.id} highlight>
            <Td muted>{i + 1}</Td>
            <Td bold>{r.full_name || r.email}</Td>
            <Td><span style={{ color: "#1e293b", fontWeight: "600" }}>{r.title}</span></Td>
            <Td>{r.author}</Td>
            <Td>{new Date(r.borrow_date).toLocaleDateString()}</Td>
            <Td><span style={{ color: "#dc2626", fontWeight: "600" }}>{new Date(r.due_date).toLocaleDateString()}</span></Td>
            <Td><Pill text={`${r.days_overdue}d`} p={C.red} /></Td>
            <Td><span style={{ color: "#dc2626", fontWeight: "800", fontSize: "14px" }}>₹{r.fine}</span></Td>
          </Trow>
        ))}
      </tbody>
    </TableWrap>
  );

  if (tab === "popular") return (
    <TableWrap>
      <Thead cols={["Rank","Title","Author","Category","Times Borrowed","Available","Total"]} />
      <tbody>
        {filtered.map((r, i) => (
          <Trow key={r.id}>
            <Td>
              <span style={{ fontWeight: "800", fontSize: "15px" }}>
                {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : <span style={{ color: "#94a3b8" }}>#{i + 1}</span>}
              </span>
            </Td>
            <Td bold>{r.title}</Td>
            <Td>{r.author}</Td>
            <Td><Pill text={r.category} p={C.blue} /></Td>
            <Td><span style={{ color: "#059669", fontWeight: "800", fontSize: "15px" }}>{r.borrow_count}</span></Td>
            <Td><span style={{ color: r.available_copies > 0 ? "#059669" : "#dc2626", fontWeight: "700" }}>{r.available_copies}</span></Td>
            <Td>{r.total_copies}</Td>
          </Trow>
        ))}
      </tbody>
    </TableWrap>
  );

  if (tab === "categories") return (
    <TableWrap>
      <Thead cols={["Category","Books","Total Copies","Available","Issued Out","Availability %"]} />
      <tbody>
        {filtered.map((r, i) => {
          const pct = r.total_copies > 0 ? Math.round((r.available_copies / r.total_copies) * 100) : 0;
          const barColor = pct > 60 ? "#059669" : pct > 30 ? "#d97706" : "#dc2626";
          return (
            <Trow key={i}>
              <Td bold>{r.category}</Td>
              <Td><span style={{ color: "#059669", fontWeight: "700" }}>{r.total_books}</span></Td>
              <Td>{r.total_copies}</Td>
              <Td><span style={{ color: "#059669", fontWeight: "700" }}>{r.available_copies}</span></Td>
              <Td><span style={{ color: "#d97706" }}>{r.issued_out}</span></Td>
              <Td>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{ flex: 1, background: "#e2e8f0", borderRadius: "4px", height: "8px", overflow: "hidden", minWidth: "80px" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: barColor, borderRadius: "4px", transition: "width 0.3s" }} />
                  </div>
                  <span style={{ color: barColor, fontWeight: "700", fontSize: "12px", flexShrink: 0 }}>{pct}%</span>
                </div>
              </Td>
            </Trow>
          );
        })}
      </tbody>
    </TableWrap>
  );

  if (tab === "memberships") return (
    <TableWrap>
      <Thead cols={["#","Email","Name","Plan","Status","Fee Paid","Borrow Limit","Start","Expiry"]} />
      <tbody>
        {filtered.map((r, i) => {
          const expired = r.expiry_date && new Date(r.expiry_date) < new Date();
          return (
            <Trow key={r.id}>
              <Td muted>{i + 1}</Td>
              <Td bold>{r.email}</Td>
              <Td>{r.full_name || "—"}</Td>
              <Td><Pill text={r.plan_type} p={r.plan_type === "premium" ? C.purple : r.plan_type === "medium" ? C.amber : C.green} /></Td>
              <Td><Pill text={expired ? "Expired" : r.membership_status} p={expired ? C.red : r.membership_status === "active" ? C.green : C.amber} /></Td>
              <Td><span style={{ color: "#059669", fontWeight: "700" }}>₹{r.fee_paid}</span></Td>
              <Td>{r.borrow_limit} books</Td>
              <Td>{r.start_date  ? new Date(r.start_date).toLocaleDateString()  : "—"}</Td>
              <Td><span style={{ color: expired ? "#dc2626" : "#059669" }}>{r.expiry_date ? new Date(r.expiry_date).toLocaleDateString() : "—"}</span></Td>
            </Trow>
          );
        })}
      </tbody>
    </TableWrap>
  );

  return null;
}

/* ── PRIMITIVE TABLE COMPONENTS ── */
function TableWrap({ children }) {
  return (
    <div style={{ background: "#ffffff", border: "1px solid #fde8e8", borderRadius: "14px", overflow: "hidden", boxShadow: "0 1px 6px rgba(0,0,0,0.05)" }}>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          {children}
        </table>
      </div>
    </div>
  );
}

function Thead({ cols }) {
  return (
    <thead>
      <tr style={{ background: "#fff5f5", borderBottom: "1px solid #fde8e8" }}>
        {cols.map((h) => (
          <th key={h} style={{
            padding: "13px 16px", textAlign: "left",
            color: "#c0392b", fontSize: "11px",
            fontWeight: "700", letterSpacing: "1.5px", textTransform: "uppercase",
            whiteSpace: "nowrap", fontFamily: "'Outfit', sans-serif",
          }}>
            {h}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function Trow({ children, highlight }) {
  return (
    <tr style={{ borderBottom: "1px solid #fde8e8", background: highlight ? "#fff5f5" : "#ffffff", transition: "background 0.15s" }}
      onMouseEnter={(e) => e.currentTarget.style.background = "#fff5f5"}
      onMouseLeave={(e) => e.currentTarget.style.background = highlight ? "#fff5f5" : "#ffffff"}
    >
      {children}
    </tr>
  );
}

function Td({ children, bold, muted }) {
  return (
    <td style={{
      padding: "12px 16px", fontSize: "13px",
      color: bold ? "#1e293b" : muted ? "#94a3b8" : "#475569",
      fontWeight: bold ? "600" : "400",
      verticalAlign: "middle", whiteSpace: "nowrap",
    }}>
      {children}
    </td>
  );
}

/* ── SUMMARY CARD ── */
function SCard({ label, value, p, emoji }) {
  return (
    <div
      style={{ background: p.bg, border: `1px solid ${p.border}`, borderTop: `3px solid ${p.color}`, borderRadius: "12px", padding: "16px 18px", transition: "all 0.15s", cursor: "default" }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 18px rgba(0,0,0,0.08)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p style={{ color: p.color, fontSize: "10px", letterSpacing: "1.5px", textTransform: "uppercase", margin: "0 0 8px", fontWeight: "700" }}>{label}</p>
          <h2 style={{ color: p.color, fontSize: "28px", fontWeight: "900", margin: 0, lineHeight: 1, fontFamily: "'Syne', sans-serif" }}>{value}</h2>
        </div>
        <span style={{ fontSize: "22px", opacity: 0.4 }}>{emoji}</span>
      </div>
    </div>
  );
}

/* ── PILL BADGE ── */
function Pill({ text, p }) {
  const pal = p || C.slate;
  return (
    <span style={{
      display: "inline-block", padding: "3px 10px", borderRadius: "20px",
      fontSize: "11px", fontWeight: "700",
      background: pal.bg, color: pal.color, border: `1px solid ${pal.border}`,
      textTransform: "capitalize",
    }}>
      {text || "—"}
    </span>
  );
}

/* ── BUTTON STYLES ── */
const titleStyle = {
  fontFamily: "'Syne', Georgia, sans-serif",
  fontSize: "26px", fontWeight: "800",
  color: "#1e293b", margin: 0, letterSpacing: "-0.3px",
};

const emptyBox = {
  background: "#ffffff", border: "1px solid #fde8e8",
  borderRadius: "14px", padding: "60px 40px",
  textAlign: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
};

const outlineBtn = {
  padding: "9px 18px", background: "#ffffff",
  border: "1px solid #e2e8f0", borderRadius: "9px",
  color: "#475569", cursor: "pointer",
  fontSize: "13px", fontWeight: "600",
  fontFamily: "'Outfit', sans-serif", transition: "all 0.15s",
};

const exportBtn = {
  padding: "9px 18px",
  background: "linear-gradient(135deg, #c0392b, #922b21)",
  border: "none", borderRadius: "9px",
  color: "#fff", cursor: "pointer",
  fontSize: "13px", fontWeight: "700",
  fontFamily: "'Outfit', sans-serif",
  boxShadow: "0 3px 14px rgba(192,57,43,0.25)",
  transition: "all 0.15s",
};