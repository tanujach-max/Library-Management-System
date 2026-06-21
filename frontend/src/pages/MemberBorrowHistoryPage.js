// frontend/src/pages/MemberBorrowHistoryPage.js
import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

/* ── PALETTE ── */
const C = {
  cream:      "#f5f0e8",
  creamDark:  "#ede7d9",
  creamDeep:  "#e0d8c8",
  sage:       "#5f7a6e",
  sageMid:    "#7a9e8e",
  sageLight:  "#a8c5b5",
  sagePale:   "#d4e6dc",
  coral:      "#d96b5a",
  coralLight: "#e8957f",
  coralPale:  "#f2d5ce",
  brown:      "#4a3728",
  brownMid:   "#7a5c48",
  sand:       "#c9b99a",
  text:       "#2d2520",
  textMid:    "#5c4a3c",
  textMuted:  "#9a8878",
  white:      "#ffffff",
  warning:    "#b8860b",
  warningPale:"#f5e8c8",
  warningBorder:"#e8c870",
  info:       "#4a7a9b",
  infoPale:   "#daeaf5",
  infoBorder: "#a0c4dc",
};

/* ── STAT PILL ── */
function StatPill({ label, value, accent, pale, border }) {
  return (
    <div style={{
      textAlign: "center",
      background: pale,
      border: `1px solid ${border}`,
      borderTop: `3px solid ${accent}`,
      padding: "12px 18px",
      borderRadius: "12px",
      minWidth: "80px",
    }}>
      <p style={{ color: C.textMuted, fontSize: "10px", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase", margin: "0 0 5px" }}>{label}</p>
      <p style={{ color: accent, fontWeight: "700", fontSize: "20px", margin: 0, fontFamily: "'Playfair Display',Georgia,serif" }}>{value}</p>
    </div>
  );
}

function MemberBorrowHistoryPage() {
  const navigate = useNavigate();
  const { id }   = useParams();
  const token    = localStorage.getItem("token");

  const [member, setMember]           = useState(null);
  const [history, setHistory]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState(null);
  const [filterStatus, setFilterStatus] = useState("all");

  const fetchHistory = useCallback(async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/users/${id}/borrow-history`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMember(res.data.member);
      setHistory(res.data.history);
    } catch (err) {
      console.error("Fetch history error:", err);
      setError(err.response?.data?.message || "Failed to load history");
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    fetchHistory();
  }, [token, navigate, fetchHistory]);

  const filtered = history.filter((h) => {
    if (filterStatus === "all")      return true;
    if (filterStatus === "borrowed") return h.status === "borrowed";
    if (filterStatus === "returned") return h.status === "returned";
    if (filterStatus === "overdue")  return h.status === "borrowed" && new Date(h.due_date) < new Date();
    return true;
  });

  const totalFine    = history.reduce((sum, h) => sum + (parseFloat(h.fine) || 0) + (parseFloat(h.damage_fine) || 0), 0);
  const activeCount  = history.filter((h) => h.status === "borrowed").length;
  const overdueCount = history.filter((h) => h.status === "borrowed" && new Date(h.due_date) < new Date()).length;

  /* ── LOADING ── */
  if (loading) return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", color: C.text }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "300px", gap: "14px" }}>
        <div style={{ width: "36px", height: "36px", borderRadius: "50%", border: `3px solid ${C.creamDeep}`, borderTop: `3px solid ${C.sage}`, animation: "spin 0.8s linear infinite" }} />
        <p style={{ color: C.textMuted, fontSize: "14px" }}>Loading borrow history…</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  /* ── ERROR ── */
  if (error) return (
    <div style={{ fontFamily: "'DM Sans',sans-serif", color: C.text }}>
      <button
        onClick={() => navigate(-1)}
        style={{ display: "flex", alignItems: "center", gap: "6px", padding: "8px 16px", background: "transparent", border: `1px solid ${C.creamDeep}`, borderRadius: "8px", color: C.textMid, cursor: "pointer", fontSize: "13.5px", marginBottom: "24px", fontFamily: "'DM Sans',sans-serif" }}
      >← Back</button>
      <div style={{ background: C.coralPale, border: `1px solid ${C.coralLight}`, borderRadius: "12px", padding: "20px 24px" }}>
        <p style={{ color: C.coral, fontWeight: "600", margin: 0 }}>Error: {error}</p>
      </div>
    </div>
  );

  return (
    <div style={{ fontFamily: "'DM Sans','Segoe UI',sans-serif", color: C.text }}>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

      {/* ── BACK BUTTON ── */}
      <button
        onClick={() => navigate(-1)}
        style={{
          display: "flex", alignItems: "center", gap: "6px",
          padding: "8px 16px", background: "transparent",
          border: `1px solid ${C.creamDeep}`, borderRadius: "8px",
          color: C.textMid, cursor: "pointer", fontSize: "13.5px",
          marginBottom: "24px", fontFamily: "'DM Sans',sans-serif",
          transition: "all 0.15s",
        }}
        onMouseEnter={(e) => { e.currentTarget.style.background = C.creamDark; e.currentTarget.style.borderColor = C.sand; }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = C.creamDeep; }}
      >← Back</button>

      {/* ── PAGE HEADER ── */}
      <div style={{ marginBottom: "24px" }}>
        <p style={{ color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase", margin: "0 0 6px" }}>Member Details</p>
        <h1 style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: "28px", fontWeight: "800", color: C.brown, margin: 0 }}>
          Borrow History
        </h1>
      </div>

      {/* ── MEMBER CARD ── */}
      {member && (
        <div style={{
          background: C.cream,
          border: `1px solid ${C.creamDeep}`,
          borderLeft: `4px solid ${C.sage}`,
          borderRadius: "14px",
          padding: "24px 26px",
          marginBottom: "28px",
          boxShadow: "0 2px 12px rgba(74,55,40,0.07)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "18px", flexWrap: "wrap" }}>
            {/* Avatar */}
            <div style={{
              width: "52px", height: "52px", borderRadius: "50%",
              background: `linear-gradient(135deg, ${C.sage}, ${C.sageMid})`,
              color: "#fff", display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: "20px", fontWeight: "700",
              flexShrink: 0, border: "3px solid rgba(255,255,255,0.6)",
              boxShadow: "0 2px 10px rgba(95,122,110,0.25)",
            }}>
              {member.email.charAt(0).toUpperCase()}
            </div>

            {/* Info */}
            <div>
              <p style={{ color: C.brown, fontWeight: "700", fontSize: "16px", margin: "0 0 4px" }}>{member.email}</p>
              <p style={{ color: C.textMuted, fontSize: "12.5px", margin: 0 }}>
                Member ID: <span style={{ color: C.textMid, fontWeight: "600" }}>#{member.id}</span>
                &nbsp;·&nbsp;
                Plan: <span style={{ color: C.sage, fontWeight: "600", textTransform: "capitalize" }}>{member.plan_type || "None"}</span>
              </p>
            </div>

            {/* Stat pills */}
            <div style={{ marginLeft: "auto", display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <StatPill label="Total"   value={history.length}     accent={C.info}    pale={C.infoPale}    border={C.infoBorder} />
              <StatPill label="Active"  value={activeCount}        accent={C.sage}    pale={C.sagePale}    border={C.sageLight} />
              <StatPill label="Overdue" value={overdueCount}       accent={C.coral}   pale={C.coralPale}   border={C.coralLight} />
              <StatPill label="Fines"   value={`₹${totalFine}`}   accent={C.warning} pale={C.warningPale} border={C.warningBorder} />
            </div>
          </div>
        </div>
      )}

      {/* ── FILTER TABS ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginBottom: "20px" }}>
        <p style={{ color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase", margin: 0 }}>
          Borrow Records
        </p>
        <div style={{ display: "flex", gap: "5px", background: C.creamDark, border: `1px solid ${C.creamDeep}`, borderRadius: "10px", padding: "4px" }}>
          {["all", "borrowed", "returned", "overdue"].map((s) => {
            const active = filterStatus === s;
            return (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                style={{
                  padding: "6px 14px",
                  border: active ? `1px solid ${C.creamDeep}` : "1px solid transparent",
                  borderRadius: "7px",
                  cursor: "pointer",
                  fontSize: "12.5px",
                  textTransform: "capitalize",
                  fontWeight: active ? "600" : "400",
                  background: active ? C.cream : "transparent",
                  color: active ? C.sage : C.textMuted,
                  boxShadow: active ? "0 1px 4px rgba(74,55,40,0.08)" : "none",
                  transition: "all 0.15s",
                  fontFamily: "'DM Sans',sans-serif",
                }}
              >{s}</button>
            );
          })}
        </div>
      </div>

      {/* ── TABLE ── */}
      {filtered.length === 0 ? (
        <div style={{ background: C.cream, border: `1px solid ${C.creamDeep}`, borderRadius: "14px", padding: "48px", textAlign: "center" }}>
          <div style={{ width: "52px", height: "52px", borderRadius: "50%", background: C.sagePale, border: `1px solid ${C.sageLight}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "22px" }}>📋</div>
          <p style={{ color: C.brown, fontWeight: "600", fontSize: "15px", margin: "0 0 5px" }}>No records found</p>
          <p style={{ color: C.textMuted, fontSize: "13px", margin: 0 }}>Try a different filter.</p>
        </div>
      ) : (
        <div style={{ background: C.cream, border: `1px solid ${C.creamDeep}`, borderRadius: "14px", overflow: "hidden", boxShadow: "0 1px 6px rgba(74,55,40,0.06)" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
              <thead>
                <tr style={{ background: C.creamDark, borderBottom: `1px solid ${C.creamDeep}` }}>
                  {["#","Book","Author","Issued","Due","Returned","Status","Fine","Damage"].map((h) => (
                    <th key={h} style={{ padding: "12px 14px", textAlign: "left", color: C.textMuted, fontWeight: "700", fontSize: "10.5px", letterSpacing: "1.2px", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((h) => {
                  const isOverdue   = h.status === "borrowed" && new Date(h.due_date) < new Date();
                  const overdueDays = isOverdue ? Math.ceil((new Date() - new Date(h.due_date)) / (1000*60*60*24)) : 0;
                  return (
                    <tr
                      key={h.id}
                      style={{ borderBottom: `1px solid ${C.creamDark}`, background: isOverdue ? "#fff8f7" : C.white, transition: "background 0.12s" }}
                      onMouseEnter={(e) => e.currentTarget.style.background = C.creamDark}
                      onMouseLeave={(e) => e.currentTarget.style.background = isOverdue ? "#fff8f7" : C.white}
                    >
                      <td style={{ padding: "12px 14px", color: C.textMuted, fontSize: "12px" }}>{h.id}</td>
                      <td style={{ padding: "12px 14px", color: C.brown, fontWeight: "600" }}>{h.title}</td>
                      <td style={{ padding: "12px 14px", color: C.textMid }}>{h.author}</td>
                      <td style={{ padding: "12px 14px", color: C.textMuted }}>{new Date(h.borrow_date).toLocaleDateString()}</td>
                      <td style={{ padding: "12px 14px" }}>
                        <span style={{ color: isOverdue ? C.coral : C.textMid, fontWeight: isOverdue ? "600" : "400" }}>
                          {new Date(h.due_date).toLocaleDateString()}
                        </span>
                        {isOverdue && (
                          <span style={{ display: "block", fontSize: "10.5px", color: C.coral, fontWeight: "600", marginTop: "2px" }}>
                            {overdueDays}d overdue
                          </span>
                        )}
                      </td>
                      <td style={{ padding: "12px 14px", color: C.textMuted }}>
                        {h.return_date ? new Date(h.return_date).toLocaleDateString() : <span style={{ color: C.creamDeep }}>—</span>}
                      </td>
                      <td style={{ padding: "12px 14px" }}>
                        {h.status === "returned" ? (
                          <span style={{ background: C.creamDark, color: C.textMuted, padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", border: `1px solid ${C.creamDeep}` }}>Returned</span>
                        ) : isOverdue ? (
                          <span style={{ background: C.coralPale, color: C.coral, padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", border: `1px solid ${C.coralLight}` }}>Overdue</span>
                        ) : (
                          <span style={{ background: C.sagePale, color: C.sage, padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", border: `1px solid ${C.sageLight}` }}>Active</span>
                        )}
                      </td>
                      <td style={{ padding: "12px 14px" }}>
                        {h.fine > 0
                          ? <span style={{ color: C.warning, fontWeight: "600" }}>₹{h.fine}</span>
                          : <span style={{ color: C.creamDeep }}>—</span>}
                      </td>
                      <td style={{ padding: "12px 14px" }}>
                        {h.damage_fine > 0
                          ? <span style={{ color: C.coral, fontWeight: "600" }}>₹{h.damage_fine} <span style={{ fontWeight: "400", color: C.textMuted, fontSize: "11px" }}>({h.damage_level})</span></span>
                          : <span style={{ color: C.creamDeep }}>—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default MemberBorrowHistoryPage;