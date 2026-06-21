// frontend/src/pages/MyBorrows.js
import { useEffect, useState, useCallback } from "react";
import axios from "axios";

export default function MyBorrows() {
  const token = localStorage.getItem("token");
  const [borrows, setBorrows]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [renewing, setRenewing]   = useState({});
  const [returning, setReturning] = useState({});

  const fetchBorrows = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/books/my-borrows", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBorrows(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { fetchBorrows(); }, [fetchBorrows]);

  const handleRenew = async (borrowId) => {
    setRenewing((p) => ({ ...p, [borrowId]: true }));
    try {
      const res = await axios.post(
        `http://localhost:5000/api/books/renew/${borrowId}`, {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`Renewed! New due date: ${new Date(res.data.new_due_date).toLocaleDateString()}\nRenewals remaining: ${res.data.renewals_remaining}`);
      fetchBorrows();
    } catch (err) { alert(err.response?.data?.message || "Renewal failed"); }
    finally { setRenewing((p) => ({ ...p, [borrowId]: false })); }
  };

  const handleRequestReturn = async (borrowId, bookTitle) => {
    if (!window.confirm(`Submit a return request for "${bookTitle}"?\n\nYou'll need to bring the book to the library counter for the librarian to process.`)) return;
    setReturning((p) => ({ ...p, [borrowId]: true }));
    try {
      const res = await axios.post(
        `http://localhost:5000/api/books/request-return/${borrowId}`, {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`✅ ${res.data.message}`);
      fetchBorrows();
    } catch (err) { alert(err.response?.data?.message || "Request failed"); }
    finally { setReturning((p) => ({ ...p, [borrowId]: false })); }
  };

  const active  = borrows.filter((b) => b.status === "borrowed");
  const history = borrows.filter((b) => b.status === "returned");

  if (loading) return (
    <div style={{ color: "#64748b", padding: "60px", textAlign: "center", fontFamily: "'Outfit', sans-serif" }}>
      Loading your borrows…
    </div>
  );

  return (
    <div style={{ fontFamily: "'Outfit', 'Segoe UI', sans-serif" }}>

      {/* ── PAGE HEADER ── */}
      <div style={{ marginBottom: "28px" }}>
        <h1 style={titleStyle}>My Borrows</h1>
        <p style={{ color: "#64748b", fontSize: "13px", margin: "4px 0 0" }}>
          <span style={statPill("#d1fae5", "#065f46", "#6ee7b7")}>{active.length} active</span>
          <span style={statPill("#f1f5f9", "#475569", "#cbd5e1")}>{history.length} returned</span>
        </p>
      </div>

      {borrows.length === 0 ? (
        <div style={emptyBox}>
          <div style={{ fontSize: "42px", marginBottom: "12px" }}>📚</div>
          <p style={{ color: "#475569", fontWeight: "600", margin: "0 0 4px" }}>No borrow records yet</p>
          <p style={{ color: "#94a3b8", fontSize: "13px", margin: 0 }}>Books you borrow will appear here.</p>
        </div>
      ) : (
        <>
          {/* ── ACTIVE BORROWS ── */}
          {active.length > 0 && (
            <>
              <p style={sLabel}>Active Borrows ({active.length})</p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px,1fr))", gap: "16px", marginBottom: "36px" }}>
                {active.map((b) => {
                  const isOverdue  = new Date(b.due_date) < new Date();
                  const daysLeft   = Math.ceil((new Date(b.due_date) - new Date()) / (1000*60*60*24));
                  const dueSoon    = !isOverdue && daysLeft <= 2;
                  const topColor   = isOverdue ? "#ef4444" : dueSoon ? "#f59e0b" : "#10b981";
                  const alreadyReq = b.return_requested === 1;

                  return (
                    <div key={b.id} style={{ ...card, borderTop: `3px solid ${topColor}` }}>
                      {b.image_url && (
                        <img src={b.image_url} alt={b.title}
                          style={{ width: "100%", height: "140px", objectFit: "cover", borderRadius: "8px", marginBottom: "12px" }}
                          loading="lazy"
                          onError={(e) => e.target.style.display = "none"} />
                      )}

                      <h3 style={{ color: "#1e293b", fontSize: "14px", fontWeight: "700", margin: "0 0 3px", fontFamily: "'Syne', sans-serif" }}>{b.title}</h3>
                      <p style={{ color: "#94a3b8", fontSize: "12px", margin: "0 0 14px" }}>{b.author}</p>

                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                        <span style={{ color: "#94a3b8", fontSize: "11px", fontWeight: "600", letterSpacing: "0.5px", textTransform: "uppercase" }}>Borrowed</span>
                        <span style={{ color: "#475569", fontSize: "11px" }}>{new Date(b.borrow_date).toLocaleDateString()}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "14px" }}>
                        <span style={{ color: "#94a3b8", fontSize: "11px", fontWeight: "600", letterSpacing: "0.5px", textTransform: "uppercase" }}>Due date</span>
                        <span style={{ color: topColor, fontSize: "11px", fontWeight: "700" }}>{new Date(b.due_date).toLocaleDateString()}</span>
                      </div>

                      {/* Status banners */}
                      {isOverdue && (
                        <div style={alertBanner("#fee2e2", "#ef4444", "#fca5a5")}>
                          ⚠ Overdue — Fine: ₹{b.fine || 0}
                        </div>
                      )}
                      {dueSoon && (
                        <div style={alertBanner("#fef3c7", "#f59e0b", "#fcd34d")}>
                          ⏰ Due in {daysLeft} day{daysLeft !== 1 ? "s" : ""}
                        </div>
                      )}
                      {alreadyReq && (
                        <div style={alertBanner("#dbeafe", "#3b82f6", "#93c5fd")}>
                          📬 Return requested — bring book to library
                        </div>
                      )}

                      {/* Request Return */}
                      {!alreadyReq && (
                        <button
                          onClick={() => handleRequestReturn(b.id, b.title)}
                          disabled={returning[b.id]}
                          style={{
                            width: "100%", padding: "8px",
                            background: returning[b.id] ? "#f1f5f9" : "#fee2e2",
                            border: `1px solid ${returning[b.id] ? "#e2e8f0" : "#fca5a5"}`,
                            borderRadius: "8px",
                            color: returning[b.id] ? "#94a3b8" : "#dc2626",
                            fontSize: "12px", fontWeight: "600",
                            cursor: returning[b.id] ? "not-allowed" : "pointer",
                            marginBottom: "8px", fontFamily: "inherit", transition: "all 0.15s",
                          }}
                        >
                          {returning[b.id] ? "Requesting…" : "📬 Request Return"}
                        </button>
                      )}

                      {/* Renew */}
                      {!isOverdue && (b.renewal_count || 0) < 2 && (
                        <button
                          onClick={() => handleRenew(b.id)}
                          disabled={renewing[b.id]}
                          style={{
                            width: "100%", padding: "8px",
                            background: renewing[b.id] ? "#f1f5f9" : "#dbeafe",
                            border: `1px solid ${renewing[b.id] ? "#e2e8f0" : "#93c5fd"}`,
                            borderRadius: "8px",
                            color: renewing[b.id] ? "#94a3b8" : "#1d4ed8",
                            fontSize: "12px", fontWeight: "600",
                            cursor: renewing[b.id] ? "not-allowed" : "pointer",
                            fontFamily: "inherit", transition: "all 0.15s",
                          }}
                        >
                          {renewing[b.id] ? "Renewing…" : `🔄 Renew (${2 - (b.renewal_count || 0)} left)`}
                        </button>
                      )}
                      {(b.renewal_count || 0) >= 2 && (
                        <p style={{ color: "#94a3b8", fontSize: "11px", textAlign: "center", margin: "6px 0 0" }}>Max renewals reached</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ── RETURN HISTORY ── */}
          {history.length > 0 && (
            <>
              <p style={sLabel}>Return History ({history.length})</p>
              <div style={tableWrapper}>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "#f0fdf4" }}>
                        {["Book", "Borrowed", "Due", "Returned", "Fine"].map((h) => (
                          <th key={h} style={thStyle}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {history.map((b, idx) => (
                        <tr
                          key={b.id}
                          style={{ borderBottom: "1px solid #e2e8f0", background: idx % 2 === 0 ? "#fff" : "#f8fffe", transition: "background 0.15s" }}
                          onMouseEnter={(e) => e.currentTarget.style.background = "#f0fdf4"}
                          onMouseLeave={(e) => e.currentTarget.style.background = idx % 2 === 0 ? "#fff" : "#f8fffe"}
                        >
                          <td style={{ padding: "11px 16px", color: "#1e293b", fontSize: "13px", fontWeight: "600" }}>{b.title}</td>
                          <td style={{ padding: "11px 16px", color: "#64748b", fontSize: "12px" }}>{new Date(b.borrow_date).toLocaleDateString()}</td>
                          <td style={{ padding: "11px 16px", color: "#64748b", fontSize: "12px" }}>{new Date(b.due_date).toLocaleDateString()}</td>
                          <td style={{ padding: "11px 16px", color: "#64748b", fontSize: "12px" }}>{b.return_date ? new Date(b.return_date).toLocaleDateString() : "—"}</td>
                          <td style={{ padding: "11px 16px", fontSize: "12px", fontWeight: "700" }}>
                            {b.fine > 0
                              ? <span style={statPill("#fef3c7", "#92400e", "#fcd34d")}>₹{b.fine}</span>
                              : <span style={statPill("#d1fae5", "#065f46", "#6ee7b7")}>None</span>
                            }
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

/* ── HELPERS ── */
const statPill = (bg, color, border) => ({
  display: "inline-block", padding: "3px 12px", borderRadius: "20px",
  background: bg, color, border: `1px solid ${border}`,
  fontSize: "12px", fontWeight: "600", marginRight: "8px",
});

const alertBanner = (bg, color, border) => ({
  background: bg, border: `1px solid ${border}`, borderRadius: "8px",
  padding: "7px 10px", marginBottom: "10px",
  color, fontSize: "11px", fontWeight: "600",
});

/* ── STYLES ── */
const titleStyle = {
  fontFamily: "'Syne', Georgia, sans-serif",
  fontSize: "26px", fontWeight: "800",
  color: "#1a4d3a", margin: 0, letterSpacing: "-0.3px",
};

const sLabel = {
  color: "#1a4d3a", fontSize: "10px", letterSpacing: "2.5px",
  textTransform: "uppercase", fontWeight: "700",
  margin: "0 0 14px", fontFamily: "'Outfit', sans-serif",
};

const emptyBox = {
  background: "#ffffff", border: "1px solid #d1fae5",
  borderRadius: "14px", padding: "60px 40px",
  textAlign: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
};

const card = {
  background: "#ffffff", border: "1px solid #d1fae5",
  borderRadius: "14px", padding: "16px",
  boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
  transition: "box-shadow 0.2s",
};

const tableWrapper = {
  background: "#ffffff", border: "1px solid #d1fae5",
  borderRadius: "14px", overflow: "hidden",
  boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
};

const thStyle = {
  padding: "12px 16px", textAlign: "left",
  color: "#1a4d3a", fontWeight: "700",
  fontSize: "11px", letterSpacing: "1.5px", textTransform: "uppercase",
  borderBottom: "1px solid #d1fae5",
  fontFamily: "'Outfit', sans-serif",
};