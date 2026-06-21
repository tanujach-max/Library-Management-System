// frontend/src/pages/MembersPage.js
// ✅ Rewired to /api/users (users table, role=user)
// ✅ Search by email
// ✅ Filter by membership status
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function MembersPage() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const [members, setMembers] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);

  const fetchMembers = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/users/members", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMembers(res.data);
    } catch (err) {
      console.error("Fetch members error:", err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token || (role !== "admin" && role !== "librarian")) {
      navigate("/Dashboard");
    } else {
      fetchMembers();
    }
  }, [token, role, navigate, fetchMembers]);

  const filtered = members.filter((m) => {
    const matchSearch = m.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      filterStatus === "all" ||
      (filterStatus === "active" && m.membership_status === "active") ||
      (filterStatus === "expired" && m.membership_status === "expired") ||
      (filterStatus === "none" && !m.membership_status);
    return matchSearch && matchStatus;
  });

  const getStatusBadge = (status) => {
    if (status === "active") return { bg: "#d1fae5", color: "#065f46", border: "#6ee7b7" };
    if (status === "expired") return { bg: "#fef3c7", color: "#92400e", border: "#fcd34d" };
    return { bg: "#f1f5f9", color: "#64748b", border: "#cbd5e1" };
  };

  const getPlanBadge = (plan) => {
    if (plan === "premium") return { bg: "#ede9fe", color: "#5b21b6", border: "#c4b5fd" };
    if (plan === "medium")  return { bg: "#fef3c7", color: "#92400e", border: "#fcd34d" };
    if (plan === "basic")   return { bg: "#dbeafe", color: "#1e40af", border: "#93c5fd" };
    return { bg: "#f1f5f9", color: "#94a3b8", border: "#e2e8f0" };
  };

  return (
    <div style={pageStyle}>
      {/* ── PAGE HEADER ── */}
      <div style={headerRow}>
        <div>
          <h1 style={titleStyle}>Members</h1>
          <p style={subtitleStyle}>Manage library members and their memberships</p>
        </div>
        <span style={countBadge}>
          {filtered.length} member{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* ── TOOLBAR ── */}
      <div style={toolbarCard}>
        <div style={searchWrap}>
          <svg style={searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            placeholder="Search by email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={searchInput}
          />
        </div>

        <select
          style={selectStyle}
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">All Members</option>
          <option value="active">Active Membership</option>
          <option value="expired">Expired Membership</option>
          <option value="none">No Membership</option>
        </select>

        <button style={backBtn} onClick={() => navigate("/Dashboard")}>
          ← Back to Dashboard
        </button>
      </div>

      {/* ── TABLE ── */}
      {loading ? (
        <div style={emptyBox}>
          <p style={{ color: "#64748b", fontSize: "14px" }}>Loading members…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={emptyBox}>
          <div style={emptyIcon}>👥</div>
          <p style={{ color: "#475569", fontWeight: "600", margin: "0 0 4px" }}>No members found</p>
          <p style={{ color: "#94a3b8", fontSize: "13px", margin: 0 }}>Try adjusting your search or filter</p>
        </div>
      ) : (
        <div style={tableWrapper}>
          <table style={tableStyle}>
            <thead>
              <tr style={{ background: "#f0fdf4" }}>
                <th style={thStyle}>ID</th>
                <th style={thStyle}>Email</th>
                <th style={thStyle}>Account</th>
                <th style={thStyle}>Plan</th>
                <th style={thStyle}>Membership</th>
                <th style={thStyle}>Expiry</th>
                <th style={thStyle}>Borrows</th>
                <th style={thStyle}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m, idx) => {
                const statusBadge = getStatusBadge(m.membership_status);
                const planBadge   = getPlanBadge(m.plan_type);
                return (
                  <tr
                    key={m.id}
                    style={{ borderBottom: "1px solid #e2e8f0", background: idx % 2 === 0 ? "#ffffff" : "#f8fffe", transition: "background 0.15s" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#f0fdf4")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = idx % 2 === 0 ? "#ffffff" : "#f8fffe")}
                  >
                    <td style={tdStyle}>
                      <span style={{ color: "#94a3b8", fontWeight: "600", fontSize: "12px" }}>#{m.id}</span>
                    </td>
                    <td style={tdStyle}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div style={avatar}>
                          {m.email.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ color: "#1e293b", fontWeight: "500" }}>{m.email}</span>
                      </div>
                    </td>
                    <td style={tdStyle}>
                      <span style={{
                        padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600",
                        background: m.isActive ? "#d1fae5" : "#fee2e2",
                        color: m.isActive ? "#065f46" : "#991b1b",
                        border: `1px solid ${m.isActive ? "#6ee7b7" : "#fca5a5"}`,
                      }}>
                        {m.isActive ? "Active" : "Blocked"}
                      </span>
                    </td>
                    <td style={tdStyle}>
                      {m.plan_type ? (
                        <span style={{
                          padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600",
                          background: planBadge.bg, color: planBadge.color, border: `1px solid ${planBadge.border}`,
                          textTransform: "capitalize",
                        }}>
                          {m.plan_type}
                        </span>
                      ) : (
                        <span style={{ color: "#cbd5e1", fontSize: "13px" }}>—</span>
                      )}
                    </td>
                    <td style={tdStyle}>
                      <span style={{
                        padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600",
                        background: statusBadge.bg, color: statusBadge.color, border: `1px solid ${statusBadge.border}`,
                        textTransform: "capitalize",
                      }}>
                        {m.membership_status || "None"}
                      </span>
                    </td>
                    <td style={{ ...tdStyle, color: "#475569" }}>
                      {m.expiry_date ? new Date(m.expiry_date).toLocaleDateString() : "—"}
                    </td>
                    <td style={tdStyle}>
                      <span style={{
                        display: "inline-flex", alignItems: "center", justifyContent: "center",
                        width: "32px", height: "32px", borderRadius: "50%",
                        background: "#fef3c7", color: "#92400e", fontWeight: "700", fontSize: "13px",
                      }}>
                        {m.total_borrows || 0}
                      </span>
                    </td>
                    <td style={tdStyle}>
                      <button
                        style={actionBtn}
                        onClick={() => navigate(`/Members/${m.id}/History`)}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "#1a4d3a"; e.currentTarget.style.color = "#fff"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#1a4d3a"; }}
                      >
                        View History
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ── STYLES ── */
const pageStyle = {
  minHeight: "100vh",
  background: "#f0fdf4",
  color: "#1e293b",
  padding: "36px 32px",
  fontFamily: "'Outfit', 'Segoe UI', sans-serif",
};

const headerRow = {
  display: "flex", alignItems: "flex-start", justifyContent: "space-between",
  marginBottom: "24px", flexWrap: "wrap", gap: "12px",
};

const titleStyle = {
  fontFamily: "'Syne', Georgia, sans-serif",
  fontSize: "28px", fontWeight: "800",
  color: "#1a4d3a", margin: "0 0 4px", letterSpacing: "-0.3px",
};

const subtitleStyle = {
  color: "#64748b", fontSize: "14px", margin: 0,
};

const countBadge = {
  padding: "6px 16px", borderRadius: "20px",
  background: "#d1fae5", color: "#065f46",
  border: "1px solid #6ee7b7",
  fontSize: "13px", fontWeight: "600",
  alignSelf: "center",
};

const toolbarCard = {
  display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center",
  background: "#ffffff", border: "1px solid #d1fae5",
  borderRadius: "12px", padding: "14px 18px",
  marginBottom: "20px",
  boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
};

const searchWrap = {
  position: "relative", flex: 1, minWidth: "200px",
};

const searchIcon = {
  position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)",
  width: "15px", height: "15px", color: "#94a3b8", pointerEvents: "none",
};

const searchInput = {
  width: "100%", padding: "9px 14px 9px 38px",
  background: "#f8fafc", border: "1px solid #e2e8f0",
  borderRadius: "8px", color: "#1e293b", fontSize: "13px",
  outline: "none", fontFamily: "inherit", boxSizing: "border-box",
  transition: "border-color 0.15s",
};

const selectStyle = {
  padding: "9px 12px", background: "#f8fafc",
  border: "1px solid #e2e8f0", borderRadius: "8px",
  color: "#475569", fontSize: "13px", fontFamily: "inherit",
  cursor: "pointer", outline: "none",
};

const backBtn = {
  padding: "9px 18px", background: "transparent",
  border: "1px solid #1a4d3a", borderRadius: "8px",
  color: "#1a4d3a", fontSize: "13px", fontWeight: "600",
  cursor: "pointer", fontFamily: "inherit",
  transition: "all 0.15s", whiteSpace: "nowrap",
};

const emptyBox = {
  background: "#ffffff", border: "1px solid #e2e8f0",
  borderRadius: "14px", padding: "60px 40px",
  textAlign: "center",
};

const emptyIcon = {
  fontSize: "40px", marginBottom: "12px",
};

const tableWrapper = {
  overflowX: "auto",
  background: "#ffffff",
  border: "1px solid #d1fae5",
  borderRadius: "14px",
  boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
  overflow: "hidden",
};

const tableStyle = {
  width: "100%", borderCollapse: "collapse",
};

const thStyle = {
  padding: "13px 16px", textAlign: "left",
  color: "#1a4d3a", fontWeight: "700", fontSize: "11px",
  letterSpacing: "1.5px", textTransform: "uppercase",
  borderBottom: "1px solid #d1fae5",
  fontFamily: "'Outfit', sans-serif",
};

const tdStyle = {
  padding: "13px 16px", fontSize: "13px", color: "#475569",
  verticalAlign: "middle",
};

const avatar = {
  width: "32px", height: "32px", borderRadius: "50%",
  background: "linear-gradient(135deg, #2d6a4f, #1a4d3a)",
  color: "#fff", fontWeight: "700", fontSize: "13px",
  display: "flex", alignItems: "center", justifyContent: "center",
  flexShrink: 0,
};

const actionBtn = {
  padding: "6px 14px", background: "transparent",
  border: "1px solid #1a4d3a", borderRadius: "7px",
  color: "#1a4d3a", cursor: "pointer", fontSize: "12px",
  fontWeight: "600", fontFamily: "inherit",
  transition: "all 0.15s",
};

export default MembersPage;