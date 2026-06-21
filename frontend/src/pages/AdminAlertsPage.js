// frontend/src/pages/AdminAlertsPage.js
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// ── Sage palette ──────────────────────────────────────────────────────
const SAGE    = "#3d6b61";
const SAGE2   = "#2d5a50";
const SAGE3   = "#1e4a40";
const SAGE_LT = "#e4f0ec";
const SAGE_MD = "#c2ddd6";
const INK     = "#1e3530";
const MUTED   = "#4a6b62";
const SOFT    = "#7a9e96";
const BORDER  = "rgba(61,107,97,0.2)";
const TERRA   = "#c8614a";
const AMBER   = "#b8823a";
const CARD_BG = "#ffffff";

function AdminAlertsPage() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const [data, setData] = useState({ lowStock: [], damaged: [] });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("lowstock");

  const fetchAlerts = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/notifications/admin-alerts", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchAlerts(); }, [fetchAlerts]);

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');`}</style>

      {/* Header */}
      <div style={{ marginBottom: "28px" }}>
        <p style={{ color: SAGE, fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", margin: "0 0 8px", fontWeight: "700" }}>
          🚨 Library Management
        </p>
        <h1 style={{ color: INK, fontSize: "28px", fontWeight: "900", margin: 0, fontFamily: "'Playfair Display', serif" }}>
          Admin <span style={{ color: SAGE }}>Alerts</span>
        </h1>
      </div>

      {/* Summary cards */}
      <div style={{ display: "flex", gap: "14px", marginBottom: "24px", flexWrap: "wrap" }}>
        <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderTop: `3px solid ${SAGE}`, borderRadius: "12px", padding: "18px 24px", minWidth: "150px", boxShadow: "0 2px 8px rgba(61,107,97,0.07)" }}>
          <p style={{ color: SOFT, fontSize: "11px", margin: "0 0 6px", letterSpacing: "1px", textTransform: "uppercase", fontWeight: "600" }}>Low Stock Books</p>
          <p style={{ color: SAGE, fontWeight: "900", fontSize: "28px", margin: 0, fontFamily: "'Playfair Display', serif" }}>
            {data.lowStock.length}
          </p>
        </div>
        <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderTop: `3px solid ${TERRA}`, borderRadius: "12px", padding: "18px 24px", minWidth: "150px", boxShadow: "0 2px 8px rgba(61,107,97,0.07)" }}>
          <p style={{ color: SOFT, fontSize: "11px", margin: "0 0 6px", letterSpacing: "1px", textTransform: "uppercase", fontWeight: "600" }}>Damaged Returns</p>
          <p style={{ color: TERRA, fontWeight: "900", fontSize: "28px", margin: 0, fontFamily: "'Playfair Display', serif" }}>
            {data.damaged.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <button
          onClick={() => setTab("lowstock")}
          style={{
            padding: "9px 18px", border: `1.5px solid ${tab === "lowstock" ? SAGE : BORDER}`,
            borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "13px",
            background: tab === "lowstock" ? SAGE : CARD_BG,
            color: tab === "lowstock" ? "#fff" : MUTED,
            transition: "all 0.2s", fontFamily: "'DM Sans', sans-serif",
          }}
        >
          📦 Low Stock ({data.lowStock.length})
        </button>
        <button
          onClick={() => setTab("damaged")}
          style={{
            padding: "9px 18px", border: `1.5px solid ${tab === "damaged" ? TERRA : BORDER}`,
            borderRadius: "8px", cursor: "pointer", fontWeight: "600", fontSize: "13px",
            background: tab === "damaged" ? TERRA : CARD_BG,
            color: tab === "damaged" ? "#fff" : MUTED,
            transition: "all 0.2s", fontFamily: "'DM Sans', sans-serif",
          }}
        >
          🔧 Damaged Books ({data.damaged.length})
        </button>
      </div>

      {loading ? (
        <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: "12px", padding: "40px", textAlign: "center" }}>
          <p style={{ color: SOFT, fontSize: "14px", margin: 0 }}>Loading alerts...</p>
        </div>
      ) : tab === "lowstock" ? (
        data.lowStock.length === 0 ? (
          <div style={{ background: SAGE_LT, border: `1px solid ${BORDER}`, borderRadius: "12px", padding: "40px", textAlign: "center" }}>
            <p style={{ color: SAGE2, fontSize: "16px", margin: 0, fontWeight: "600" }}>✅ All books have sufficient stock!</p>
          </div>
        ) : (
          <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: "14px", overflow: "hidden", boxShadow: "0 2px 8px rgba(61,107,97,0.07)" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: SAGE_LT }}>
                    <th style={thStyle}>Book</th>
                    <th style={thStyle}>Author</th>
                    <th style={thStyle}>Available</th>
                    <th style={thStyle}>Total</th>
                    <th style={thStyle}>Status</th>
                    <th style={thStyle}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.lowStock.map((b, i) => (
                    <tr key={b.id} style={{ borderBottom: `1px solid ${BORDER}`, background: i % 2 === 0 ? CARD_BG : "#f9fcfb" }}>
                      <td style={{ ...tdStyle, color: INK, fontWeight: "600" }}>{b.title}</td>
                      <td style={{ ...tdStyle, color: MUTED }}>{b.author}</td>
                      <td style={{ ...tdStyle, color: b.available_copies === 0 ? TERRA : AMBER, fontWeight: "700", fontSize: "15px" }}>
                        {b.available_copies}
                      </td>
                      <td style={{ ...tdStyle, color: MUTED }}>{b.total_copies}</td>
                      <td style={tdStyle}>
                        <span style={{
                          padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600",
                          background: b.available_copies === 0 ? "rgba(200,97,74,0.1)" : "rgba(184,130,58,0.1)",
                          color: b.available_copies === 0 ? TERRA : AMBER,
                          border: `1px solid ${b.available_copies === 0 ? "rgba(200,97,74,0.25)" : "rgba(184,130,58,0.25)"}`,
                        }}>
                          {b.available_copies === 0 ? "Out of Stock" : "Low Stock"}
                        </span>
                      </td>
                      <td style={tdStyle}>
                        <button
                          onClick={() => navigate(`/edit-book/${b.id}`)}
                          style={{
                            padding: "6px 14px", background: SAGE_LT, border: `1px solid ${BORDER}`,
                            borderRadius: "7px", color: SAGE2, cursor: "pointer", fontSize: "12px",
                            fontWeight: "600", transition: "all 0.2s", fontFamily: "'DM Sans', sans-serif",
                          }}
                          onMouseEnter={(e) => { e.target.style.background = SAGE_MD; e.target.style.borderColor = SAGE; }}
                          onMouseLeave={(e) => { e.target.style.background = SAGE_LT; e.target.style.borderColor = BORDER; }}
                        >
                          Restock
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        data.damaged.length === 0 ? (
          <div style={{ background: SAGE_LT, border: `1px solid ${BORDER}`, borderRadius: "12px", padding: "40px", textAlign: "center" }}>
            <p style={{ color: SAGE2, fontSize: "16px", margin: 0, fontWeight: "600" }}>✅ No damaged book reports!</p>
          </div>
        ) : (
          <div style={{ background: CARD_BG, border: `1px solid ${BORDER}`, borderRadius: "14px", overflow: "hidden", boxShadow: "0 2px 8px rgba(61,107,97,0.07)" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: SAGE_LT }}>
                    <th style={thStyle}>Book</th>
                    <th style={thStyle}>Returned By</th>
                    <th style={thStyle}>Damage Level</th>
                    <th style={thStyle}>Fine Charged</th>
                    <th style={thStyle}>Return Date</th>
                  </tr>
                </thead>
                <tbody>
                  {data.damaged.map((d, i) => (
                    <tr key={d.id} style={{ borderBottom: `1px solid ${BORDER}`, background: i % 2 === 0 ? CARD_BG : "#f9fcfb" }}>
                      <td style={{ ...tdStyle, color: INK, fontWeight: "600" }}>{d.title}</td>
                      <td style={{ ...tdStyle, color: MUTED }}>{d.returned_by}</td>
                      <td style={tdStyle}>
                        <span style={{
                          padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600",
                          background: d.damage_level === "major" ? "rgba(200,97,74,0.1)"
                            : d.damage_level === "medium" ? "rgba(184,130,58,0.1)"
                            : "rgba(61,107,97,0.1)",
                          color: d.damage_level === "major" ? TERRA
                            : d.damage_level === "medium" ? AMBER
                            : SAGE,
                          border: `1px solid ${d.damage_level === "major" ? "rgba(200,97,74,0.25)"
                            : d.damage_level === "medium" ? "rgba(184,130,58,0.25)"
                            : BORDER}`,
                          textTransform: "capitalize",
                        }}>
                          {d.damage_level}
                        </span>
                      </td>
                      <td style={{ ...tdStyle, color: AMBER, fontWeight: "700" }}>₹{d.damage_fine}</td>
                      <td style={{ ...tdStyle, color: MUTED }}>{new Date(d.return_date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}
    </div>
  );
}

const thStyle = {
  padding: "13px 16px", textAlign: "left", color: SAGE2,
  fontSize: "11px", fontWeight: "700", letterSpacing: "1px",
  textTransform: "uppercase", whiteSpace: "nowrap",
  borderBottom: `1px solid ${BORDER}`,
};
const tdStyle = {
  padding: "12px 16px", fontSize: "13px", color: MUTED,
};

export default AdminAlertsPage;