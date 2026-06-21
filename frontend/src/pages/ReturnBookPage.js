// frontend/src/pages/ReturnBookPage.js
// ✅ Added damage level selector: none / minor / medium / major
// ✅ Shows fine breakdown: overdue fine + damage fine
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const DAMAGE_FINES = {
  none:   { label: "No Damage",     fine: 0,   color: "#059669", bg: "#d1fae5", border: "#6ee7b7", desc: "Book returned in perfect condition" },
  minor:  { label: "Minor Damage",  fine: 50,  color: "#d97706", bg: "#fef3c7", border: "#fcd34d", desc: "Small scratches, bent pages (₹50)" },
  medium: { label: "Medium Damage", fine: 150, color: "#ea580c", bg: "#ffedd5", border: "#fdba74", desc: "Torn pages, water damage (₹150)" },
  major:  { label: "Major Damage",  fine: 500, color: "#dc2626", bg: "#fee2e2", border: "#fca5a5", desc: "Severely damaged or cover missing (₹500)" },
};

function ReturnBookPage() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role  = localStorage.getItem("role");

  const [activeBorrows, setActiveBorrows]   = useState([]);
  const [selectedBorrow, setSelectedBorrow] = useState("");
  const [damageLevel, setDamageLevel]       = useState("none");
  const [result, setResult]                 = useState(null);
  const [loading, setLoading]               = useState(false);

  useEffect(() => {
    if (!token || (role !== "admin" && role !== "librarian")) navigate("/Dashboard");
  }, [token, role, navigate]);

  const fetchActiveBorrows = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/books/librarian-borrows", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setActiveBorrows(res.data.filter((b) => b.status === "borrowed"));
    } catch (err) { console.error(err); }
  }, [token]);

  useEffect(() => { fetchActiveBorrows(); }, [fetchActiveBorrows]);

  const handleReturn = async (e) => {
    e.preventDefault();
    if (!selectedBorrow) { alert("Please select a borrow record"); return; }
    setLoading(true);
    setResult(null);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/books/return-book",
        { borrow_id: selectedBorrow, damage_level: damageLevel },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult(res.data);
      setSelectedBorrow("");
      setDamageLevel("none");
      fetchActiveBorrows();
    } catch (err) {
      alert(err.response?.data?.message || "Return failed");
    } finally {
      setLoading(false);
    }
  };

  const selected   = activeBorrows.find((b) => b.id === parseInt(selectedBorrow));
  const damageFine = DAMAGE_FINES[damageLevel];
  const isOverdue  = selected && new Date(selected.due_date) < new Date();
  const overdueDays = selected
    ? Math.ceil((new Date() - new Date(selected.due_date)) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <div style={{ fontFamily: "'Outfit', 'Segoe UI', sans-serif" }}>

      {/* ── PAGE HEADER ── */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px", marginBottom: "26px" }}>
        <div>
          <h1 style={titleStyle}>Return Book</h1>
          <p style={{ color: "#64748b", fontSize: "13px", margin: "4px 0 0" }}>
            Process book returns and assess any damage fines
          </p>
        </div>
        <button
          style={backBtn}
          onClick={() => navigate("/Dashboard")}
          onMouseEnter={(e) => { e.currentTarget.style.background = "#1a4d3a"; e.currentTarget.style.color = "#fff"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#1a4d3a"; }}
        >
          ← Back to Dashboard
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>

        {/* ── LEFT: Form ── */}
        <div style={card}>
          <p style={cardLabel}>Process Return</p>

          {/* Select borrow */}
          <label style={labelStyle}>Select Borrow Record</label>
          <select
            style={selectStyle}
            value={selectedBorrow}
            onChange={(e) => { setSelectedBorrow(e.target.value); setResult(null); }}
            onFocus={(e) => e.target.style.borderColor = "#fca5a5"}
            onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
          >
            <option value="">— Select an active borrow —</option>
            {activeBorrows.map((b) => (
              <option key={b.id} value={b.id}>
                [{b.id}] {b.email} → {b.title} (due: {new Date(b.due_date).toLocaleDateString()})
              </option>
            ))}
          </select>

          {/* Selected borrow info */}
          {selected && (
            <div style={{
              background: "#fff5f5", border: "1px solid #fde8e8",
              borderLeft: "4px solid #c0392b",
              borderRadius: "10px", padding: "14px 16px",
              marginBottom: "18px", lineHeight: "1.9",
            }}>
              <p style={{ margin: 0, fontSize: "13px", color: "#475569" }}>
                👤 User: <b style={{ color: "#1e293b" }}>{selected.email}</b>
              </p>
              <p style={{ margin: 0, fontSize: "13px", color: "#475569" }}>
                📖 Book: <b style={{ color: "#1e293b" }}>{selected.title}</b>
              </p>
              <p style={{ margin: 0, fontSize: "13px", color: "#475569" }}>
                📅 Due: <b style={{ color: "#1e293b" }}>{new Date(selected.due_date).toLocaleDateString()}</b>
              </p>
              <span style={{
                display: "inline-block", marginTop: "6px",
                padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "700",
                background: isOverdue ? "#fee2e2" : "#d1fae5",
                color:      isOverdue ? "#dc2626" : "#065f46",
                border:     `1px solid ${isOverdue ? "#fca5a5" : "#6ee7b7"}`,
              }}>
                {isOverdue ? `⚠ Overdue by ${overdueDays} day${overdueDays !== 1 ? "s" : ""}` : "✅ Within due date"}
              </span>
            </div>
          )}

          {/* Damage assessment */}
          <label style={{ ...labelStyle, marginTop: "4px" }}>Damage Assessment</label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "18px" }}>
            {Object.entries(DAMAGE_FINES).map(([key, val]) => (
              <div
                key={key}
                onClick={() => setDamageLevel(key)}
                style={{
                  padding: "14px", borderRadius: "10px", cursor: "pointer",
                  border: `2px solid ${damageLevel === key ? val.color : "#e2e8f0"}`,
                  background: damageLevel === key ? val.bg : "#fafafa",
                  transition: "all 0.15s",
                }}
              >
                <p style={{ color: val.color, fontWeight: "700", fontSize: "13px", margin: "0 0 4px" }}>{val.label}</p>
                <p style={{ color: "#94a3b8", fontSize: "11px", margin: 0, lineHeight: "1.4" }}>{val.desc}</p>
              </div>
            ))}
          </div>

          {/* Fine preview */}
          <div style={{
            background: "#fff5f5", border: "1px solid #fde8e8",
            borderRadius: "10px", padding: "14px 16px", marginBottom: "20px", lineHeight: "2",
          }}>
            <p style={{ color: "#94a3b8", fontSize: "11px", fontWeight: "700", letterSpacing: "1.5px", textTransform: "uppercase", margin: "0 0 8px" }}>Fine Breakdown</p>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
              <span style={{ color: "#64748b" }}>⏰ Overdue fine</span>
              <span style={{ color: "#d97706", fontWeight: "600" }}>Calculated on return</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
              <span style={{ color: "#64748b" }}>🔨 Damage fine</span>
              <span style={{ color: damageFine.color, fontWeight: "700" }}>
                ₹{damageFine.fine} ({damageFine.label})
              </span>
            </div>
          </div>

          <button
            onClick={handleReturn}
            disabled={loading || !selectedBorrow}
            style={{
              width: "100%", padding: "13px",
              background: loading || !selectedBorrow
                ? "#f1f5f9"
                : "linear-gradient(135deg, #c0392b, #922b21)",
              border: "none", borderRadius: "9px",
              color: loading || !selectedBorrow ? "#94a3b8" : "#fff",
              fontWeight: "700", fontSize: "14px",
              cursor: loading || !selectedBorrow ? "not-allowed" : "pointer",
              fontFamily: "inherit", letterSpacing: "0.3px",
              boxShadow: loading || !selectedBorrow ? "none" : "0 3px 14px rgba(192,57,43,0.25)",
              transition: "all 0.2s",
            }}
          >
            {loading ? "Processing…" : "📥 Process Return"}
          </button>
        </div>

        {/* ── RIGHT: Result + Active borrows ── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>

          {/* Return result */}
          {result && (
            <div style={{ ...card, borderTop: "3px solid #059669" }}>
              <p style={{ ...cardLabel, color: "#059669" }}>✅ Return Summary</p>

              {[
                { label: "Status",       value: result.message,      color: "#059669" },
                {
                  label: "Overdue Fine",
                  value: `₹${result.overdue_fine}`,
                  color: result.overdue_fine > 0 ? "#dc2626" : "#059669",
                },
                {
                  label: "Damage Fine",
                  value: `₹${result.damage_fine} (${result.damage_level})`,
                  color: result.damage_fine > 0 ? "#d97706" : "#059669",
                },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #fde8e8" }}>
                  <span style={{ color: "#64748b", fontSize: "13px" }}>{label}</span>
                  <span style={{ color, fontWeight: "700", fontSize: "13px" }}>{value}</span>
                </div>
              ))}

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "14px", marginTop: "4px" }}>
                <span style={{ color: "#1e293b", fontWeight: "700", fontSize: "15px" }}>Total Fine</span>
                <span style={{
                  padding: "4px 14px", borderRadius: "20px", fontWeight: "800", fontSize: "16px",
                  background: result.total_fine > 0 ? "#fee2e2" : "#d1fae5",
                  color:      result.total_fine > 0 ? "#dc2626" : "#065f46",
                  border:     `1px solid ${result.total_fine > 0 ? "#fca5a5" : "#6ee7b7"}`,
                }}>
                  ₹{result.total_fine}
                </span>
              </div>

              {result.total_fine === 0 && (
                <p style={{ color: "#059669", marginTop: "14px", textAlign: "center", fontSize: "13px", fontWeight: "600" }}>
                  🎉 No fines! Book returned on time in good condition.
                </p>
              )}
            </div>
          )}

          {/* Active borrows quick reference */}
          <div style={card}>
            <p style={cardLabel}>Active Borrows ({activeBorrows.length})</p>

            {activeBorrows.length === 0 ? (
              <div style={{ textAlign: "center", padding: "24px 0" }}>
                <p style={{ fontSize: "28px", margin: "0 0 8px" }}>📭</p>
                <p style={{ color: "#94a3b8", fontSize: "13px", margin: 0 }}>No active borrows.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {activeBorrows.slice(0, 8).map((b) => {
                  const overdue = new Date(b.due_date) < new Date();
                  const isSelected = selectedBorrow === String(b.id);
                  return (
                    <div
                      key={b.id}
                      onClick={() => { setSelectedBorrow(String(b.id)); setResult(null); }}
                      style={{
                        padding: "10px 12px", borderRadius: "8px", cursor: "pointer",
                        background: isSelected ? "#fff5f5" : "#fafafa",
                        border: `1px solid ${isSelected ? "#fca5a5" : "#e2e8f0"}`,
                        borderLeft: `4px solid ${overdue ? "#dc2626" : "#059669"}`,
                        transition: "all 0.15s",
                      }}
                      onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = "#fff5f5"; }}
                      onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = "#fafafa"; }}
                    >
                      <p style={{ color: "#1e293b", fontSize: "13px", fontWeight: "600", margin: "0 0 2px" }}>
                        <span style={{ color: "#c0392b", fontWeight: "700" }}>#{b.id}</span> — {b.email}
                      </p>
                      <p style={{ color: "#94a3b8", fontSize: "11px", margin: 0 }}>
                        {b.title} · Due: {new Date(b.due_date).toLocaleDateString()}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── STYLES ── */
const titleStyle = {
  fontFamily: "'Syne', Georgia, sans-serif",
  fontSize: "26px", fontWeight: "800",
  color: "#1e293b", margin: 0, letterSpacing: "-0.3px",
};

const backBtn = {
  padding: "9px 18px", background: "transparent",
  border: "1px solid #1a4d3a", borderRadius: "8px",
  color: "#1a4d3a", fontSize: "13px", fontWeight: "600",
  cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
  whiteSpace: "nowrap",
};

const card = {
  background: "#ffffff", border: "1px solid #fde8e8",
  borderRadius: "14px", padding: "24px",
  boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
};

const cardLabel = {
  fontFamily: "'Syne', sans-serif",
  color: "#1e293b", fontSize: "15px", fontWeight: "800",
  margin: "0 0 18px", letterSpacing: "-0.2px",
};

const labelStyle = {
  display: "block", color: "#64748b",
  fontSize: "11px", fontWeight: "700",
  marginBottom: "8px", letterSpacing: "1px", textTransform: "uppercase",
};

const selectStyle = {
  width: "100%", padding: "10px 14px",
  background: "#fafafa", color: "#1e293b",
  border: "1px solid #e2e8f0", borderRadius: "8px",
  marginBottom: "16px", fontSize: "13px",
  fontFamily: "inherit", outline: "none", cursor: "pointer",
  transition: "border-color 0.15s",
};

export default ReturnBookPage;