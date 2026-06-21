// frontend/src/pages/OverdueReport.js
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function OverdueReport() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const userObj = JSON.parse(localStorage.getItem("user") || "{}");
  const role = (userObj.role || localStorage.getItem("role") || "").toLowerCase();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchReport = useCallback(async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/books/overdue-records",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRecords(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token || (role !== "admin" && role !== "librarian")) {
      navigate("/dashboard");
    } else {
      fetchReport();
    }
  }, [token, role, navigate, fetchReport]);

  const filtered = records.filter(
    (r) =>
      r.email?.toLowerCase().includes(search.toLowerCase()) ||
      r.title?.toLowerCase().includes(search.toLowerCase())
  );

  const totalFine = filtered.reduce(
    (sum, r) => sum + (parseFloat(r.fine) || 0), 0
  );

  return (
    <div style={{ fontFamily: "'Outfit', 'Segoe UI', sans-serif" }}>

      {/* ── PAGE HEADER ── */}
      <div style={{ marginBottom: "26px" }}>
        <h1 style={titleStyle}>Overdue Report</h1>
        <p style={{ color: "#64748b", fontSize: "13px", margin: "4px 0 0" }}>
          Books past their due date and outstanding fines
        </p>
      </div>

      {/* ── SUMMARY CARDS ── */}
      <div style={{ display: "flex", gap: "16px", flexWrap: "wrap", marginBottom: "24px" }}>
        <div style={{ ...summaryCard, borderTop: "3px solid #ef4444" }}>
          <p style={{ color: "#94a3b8", fontSize: "11px", fontWeight: "700", letterSpacing: "1.5px", textTransform: "uppercase", margin: "0 0 8px" }}>
            Overdue Books
          </p>
          <p style={{ color: "#dc2626", fontWeight: "800", fontSize: "32px", margin: 0, fontFamily: "'Syne', sans-serif", letterSpacing: "-0.5px" }}>
            {filtered.length}
          </p>
        </div>
        <div style={{ ...summaryCard, borderTop: "3px solid #f59e0b" }}>
          <p style={{ color: "#94a3b8", fontSize: "11px", fontWeight: "700", letterSpacing: "1.5px", textTransform: "uppercase", margin: "0 0 8px" }}>
            Total Fines
          </p>
          <p style={{ color: "#d97706", fontWeight: "800", fontSize: "32px", margin: 0, fontFamily: "'Syne', sans-serif", letterSpacing: "-0.5px" }}>
            ₹{totalFine.toFixed(2)}
          </p>
        </div>
      </div>

      {/* ── SEARCH ── */}
      <div style={searchWrap}>
        <svg style={searchIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          placeholder="Search by user or book..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={inputStyle}
        />
      </div>

      {/* ── CONTENT ── */}
      {loading ? (
        <div style={emptyBox}>
          <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>Loading records…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={emptyBox}>
          <div style={{ fontSize: "40px", marginBottom: "12px" }}>✅</div>
          <p style={{ color: "#065f46", fontWeight: "700", fontSize: "16px", margin: "0 0 4px" }}>No overdue books!</p>
          <p style={{ color: "#94a3b8", fontSize: "13px", margin: 0 }}>Everything is returned on time.</p>
        </div>
      ) : (
        <div style={tableWrapper}>
          <div style={{ overflowX: "auto" }}>
            <table style={tableStyle}>
              <thead>
                <tr style={{ background: "#f0fdf4" }}>
                  {["User", "Book", "Author", "Issued", "Due Date", "Days Overdue", "Fine"].map((h) => (
                    <th key={h} style={thStyle}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((r, idx) => (
                  <tr
                    key={r.id}
                    style={{ borderBottom: "1px solid #e2e8f0", background: idx % 2 === 0 ? "#ffffff" : "#f8fffe", transition: "background 0.15s" }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "#f0fdf4"}
                    onMouseLeave={(e) => e.currentTarget.style.background = idx % 2 === 0 ? "#ffffff" : "#f8fffe"}
                  >
                    <td style={tdStyle}>
                      <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
                        <div style={avatar}>{r.email?.charAt(0).toUpperCase()}</div>
                        <span style={{ color: "#1e293b", fontWeight: "500" }}>{r.email}</span>
                      </div>
                    </td>
                    <td style={{ ...tdStyle, color: "#1a4d3a", fontWeight: "600" }}>{r.title}</td>
                    <td style={{ ...tdStyle, color: "#94a3b8" }}>{r.author}</td>
                    <td style={{ ...tdStyle, color: "#64748b" }}>{new Date(r.borrow_date).toLocaleDateString()}</td>
                    <td style={tdStyle}>
                      <span style={{
                        padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "600",
                        background: "#fee2e2", color: "#dc2626", border: "1px solid #fca5a5",
                      }}>
                        {new Date(r.due_date).toLocaleDateString()}
                      </span>
                    </td>
                    <td style={tdStyle}>
                      <span style={{
                        background: "#fee2e2", color: "#dc2626",
                        border: "1px solid #fca5a5",
                        padding: "3px 10px", borderRadius: "20px",
                        fontWeight: "700", fontSize: "12px",
                      }}>
                        {r.days_overdue}d
                      </span>
                    </td>
                    <td style={tdStyle}>
                      <span style={{
                        padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "700",
                        background: "#fef3c7", color: "#d97706", border: "1px solid #fcd34d",
                      }}>
                        ₹{r.fine}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── STYLES ── */
const titleStyle = {
  fontFamily: "'Syne', Georgia, sans-serif",
  fontSize: "26px", fontWeight: "800",
  color: "#1a4d3a", margin: 0, letterSpacing: "-0.3px",
};

const summaryCard = {
  background: "#ffffff", padding: "18px 26px",
  borderRadius: "12px", minWidth: "150px",
  border: "1px solid #e2e8f0",
  boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
};

const searchWrap = {
  position: "relative", display: "inline-block",
  marginBottom: "18px", width: "100%", maxWidth: "320px",
};

const searchIcon = {
  position: "absolute", left: "12px", top: "50%",
  transform: "translateY(-50%)",
  width: "15px", height: "15px",
  color: "#94a3b8", pointerEvents: "none",
};

const inputStyle = {
  width: "100%", padding: "9px 14px 9px 38px",
  background: "#ffffff", border: "1px solid #e2e8f0",
  borderRadius: "8px", color: "#1e293b", fontSize: "13px",
  outline: "none", fontFamily: "inherit", boxSizing: "border-box",
  transition: "border-color 0.15s",
};

const emptyBox = {
  background: "#ffffff", border: "1px solid #d1fae5",
  borderRadius: "14px", padding: "60px 40px",
  textAlign: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
  marginTop: "8px",
};

const tableWrapper = {
  background: "#ffffff", border: "1px solid #d1fae5",
  borderRadius: "14px", overflow: "hidden",
  boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
  marginTop: "4px",
};

const tableStyle = { width: "100%", borderCollapse: "collapse" };

const thStyle = {
  padding: "13px 16px", textAlign: "left",
  color: "#1a4d3a", fontWeight: "700",
  fontSize: "11px", letterSpacing: "1.5px", textTransform: "uppercase",
  borderBottom: "1px solid #d1fae5",
  fontFamily: "'Outfit', sans-serif", whiteSpace: "nowrap",
};

const tdStyle = {
  padding: "12px 16px", fontSize: "13px",
  color: "#475569", verticalAlign: "middle",
};

const avatar = {
  width: "30px", height: "30px", borderRadius: "50%",
  background: "linear-gradient(135deg, #2d6a4f, #1a4d3a)",
  color: "#fff", fontWeight: "700", fontSize: "12px",
  display: "flex", alignItems: "center", justifyContent: "center",
  flexShrink: 0,
};

export default OverdueReport;