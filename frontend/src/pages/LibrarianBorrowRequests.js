// frontend/src/pages/LibrarianBorrowRequests.js
import { useEffect, useState, useCallback } from "react";
import axios from "axios";

// ── Theme tokens ─────────────────────────────────────────────────────
const TERRA   = "#c8614a";
const SAGE    = "#4a7a70";
const SAGE2   = "#3a6a60";
const SAGE_LT = "#eef5f2";
const CREAM   = "#faf7f2";
const AMBER   = "#b8823a";
const INK     = "#2d2d2a";
const MUTED   = "#6a7e78";
const SOFT    = "#9aaa9e";
const BORDER  = "rgba(74,122,112,0.18)";
const CARD_BG = "#fff";

const FILTER_CONFIG = {
  pending:  { label:"Pending",  active:{ bg:AMBER,       color:"#fff" }, accent: AMBER  },
  approved: { label:"Approved", active:{ bg:"#2e8b57",   color:"#fff" }, accent:"#2e8b57" },
  rejected: { label:"Rejected", active:{ bg:TERRA,       color:"#fff" }, accent: TERRA  },
};

function LibrarianBorrowRequests() {
  const token = localStorage.getItem("token");

  const [requests, setRequests] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState("pending");
  const [acting,   setActing]   = useState({});   // { [id]: "approving"|"rejecting" }

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `http://localhost:5000/api/books/borrow-requests?status=${filter}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRequests(res.data);
    } catch (err) {
      console.error("Fetch requests error:", err);
    } finally {
      setLoading(false);
    }
  }, [token, filter]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const handleApprove = async (id) => {
    setActing((p) => ({ ...p, [id]:"approving" }));
    try {
      await axios.post(
        `http://localhost:5000/api/books/approve-request/${id}`, {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.message || "Approval failed");
    } finally {
      setActing((p) => ({ ...p, [id]:null }));
    }
  };

  const handleReject = async (id) => {
    setActing((p) => ({ ...p, [id]:"rejecting" }));
    try {
      await axios.post(
        `http://localhost:5000/api/books/reject-request/${id}`, {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.message || "Reject failed");
    } finally {
      setActing((p) => ({ ...p, [id]:null }));
    }
  };

  const cfg = FILTER_CONFIG[filter];

  return (
    <div style={{ fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        .req-card:hover { box-shadow:0 6px 24px rgba(74,122,112,0.12) !important; transform:translateY(-1px); }
        .approve-btn:hover:not(:disabled) { background:#236b43 !important; box-shadow:0 4px 14px rgba(46,139,87,0.35) !important; }
        .reject-btn:hover:not(:disabled)  { background:${TERRA}cc !important; box-shadow:0 4px 14px rgba(200,97,74,0.35) !important; }
        .filter-tab:hover { opacity:0.85; }
      `}</style>

      {/* Header */}
      <div style={{ marginBottom:"24px" }}>
        <p style={{ color:SAGE2, fontSize:"11px", letterSpacing:"2px", textTransform:"uppercase", fontWeight:"700", margin:"0 0 6px" }}>
          Librarian Panel
        </p>
        <h1 style={{ color:INK, fontSize:"28px", fontWeight:"900", margin:"0 0 4px", fontFamily:"'Playfair Display',serif" }}>
          Borrow Requests
        </h1>
        <p style={{ color:MUTED, fontSize:"14px", margin:0 }}>
          Review and action member borrow requests.
        </p>
      </div>

      {/* Filter tabs */}
      <div style={{ display:"flex", gap:"8px", marginBottom:"24px", flexWrap:"wrap", alignItems:"center" }}>
        {Object.entries(FILTER_CONFIG).map(([key, c]) => {
          const isActive = filter === key;
          return (
            <button
              key={key}
              className="filter-tab"
              onClick={() => setFilter(key)}
              style={{
                padding:"8px 20px", border:"none", borderRadius:"20px",
                cursor:"pointer", fontSize:"13px", fontWeight: isActive ? "700" : "500",
                fontFamily:"'DM Sans',sans-serif", transition:"all 0.18s",
                background: isActive ? c.active.bg : CARD_BG,
                color:      isActive ? c.active.color : MUTED,
                border:     isActive ? "none" : `1px solid ${BORDER}`,
                boxShadow:  isActive ? `0 3px 12px ${c.accent}35` : "none",
              }}
            >
              {c.label}
            </button>
          );
        })}
        <span style={{ color:SOFT, fontSize:"13px", marginLeft:"4px", fontFamily:"'DM Sans',sans-serif" }}>
          {requests.length} request{requests.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Content */}
      {loading ? (
        <div style={{ display:"flex", alignItems:"center", gap:"10px", color:MUTED, padding:"32px 0" }}>
          <span style={{ fontSize:"20px" }}>📬</span>
          <span>Loading requests…</span>
        </div>
      ) : requests.length === 0 ? (
        <div style={{
          background:CARD_BG, padding:"48px", borderRadius:"14px",
          textAlign:"center", border:`1px solid ${BORDER}`,
          boxShadow:"0 2px 8px rgba(74,122,112,0.06)",
        }}>
          <p style={{ fontSize:"36px", margin:"0 0 12px" }}>
            {filter === "pending" ? "📭" : filter === "approved" ? "✅" : "🚫"}
          </p>
          <p style={{ color:MUTED, fontSize:"15px", margin:0, fontFamily:"'DM Sans',sans-serif" }}>
            No {filter} borrow requests.
          </p>
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
          {requests.map((r) => {
            const isAvail   = r.available_copies > 0;
            const isActing  = acting[r.id];
            return (
              <div
                key={r.id}
                className="req-card"
                style={{
                  background:CARD_BG, padding:"18px 22px", borderRadius:"12px",
                  borderLeft:`3px solid ${cfg.accent}`,
                  border:`1px solid ${BORDER}`, borderLeft:`3px solid ${cfg.accent}`,
                  display:"flex", justifyContent:"space-between",
                  alignItems:"center", gap:"16px", flexWrap:"wrap",
                  boxShadow:"0 2px 8px rgba(74,122,112,0.06)",
                  transition:"all 0.2s ease",
                }}
              >
                {/* Left info */}
                <div style={{ flex:1, minWidth:"200px" }}>
                  <div style={{ display:"flex", alignItems:"center", gap:"10px", flexWrap:"wrap", marginBottom:"6px" }}>
                    <span style={{ color:INK, fontWeight:"700", fontSize:"15px", fontFamily:"'DM Sans',sans-serif" }}>
                      {r.book_title || r.title}
                    </span>
                    <span style={{ color:MUTED, fontSize:"13px" }}>by {r.author}</span>
                    <span style={{
                      padding:"2px 10px", borderRadius:"10px", fontSize:"11px", fontWeight:"700",
                      fontFamily:"'DM Sans',sans-serif",
                      background: isAvail ? "rgba(46,139,87,0.09)"   : "rgba(200,97,74,0.09)",
                      color:      isAvail ? "#2e8b57"                 : TERRA,
                      border:`1px solid ${isAvail ? "rgba(46,139,87,0.2)" : "rgba(200,97,74,0.2)"}`,
                    }}>
                      {isAvail ? `${r.available_copies} available` : "Not available"}
                    </span>
                  </div>
                  <p style={{ color:MUTED, fontSize:"13px", margin:0, fontFamily:"'DM Sans',sans-serif" }}>
                    Requested by:{" "}
                    <span style={{ color:INK, fontWeight:"600" }}>{r.user_email || r.email}</span>
                    {r.request_date && (
                      <span style={{ color:SOFT }}>
                        {" "}· {new Date(r.request_date).toLocaleString()}
                      </span>
                    )}
                  </p>
                </div>

                {/* Right actions */}
                {filter === "pending" ? (
                  <div style={{ display:"flex", gap:"8px", flexShrink:0 }}>
                    <button
                      className="approve-btn"
                      onClick={() => handleApprove(r.id)}
                      disabled={!!isActing}
                      style={{
                        padding:"8px 18px", background:"#2e8b57", border:"none",
                        borderRadius:"8px", color:"#fff", cursor: isActing ? "not-allowed" : "pointer",
                        fontWeight:"700", fontSize:"13px", fontFamily:"'DM Sans',sans-serif",
                        opacity: isActing ? 0.6 : 1, transition:"all 0.18s",
                        boxShadow:"0 2px 8px rgba(46,139,87,0.2)",
                      }}
                    >
                      {isActing === "approving" ? "Approving…" : "✓ Approve"}
                    </button>
                    <button
                      className="reject-btn"
                      onClick={() => handleReject(r.id)}
                      disabled={!!isActing}
                      style={{
                        padding:"8px 18px", background:CREAM, border:`1.5px solid ${TERRA}`,
                        borderRadius:"8px", color:TERRA, cursor: isActing ? "not-allowed" : "pointer",
                        fontWeight:"700", fontSize:"13px", fontFamily:"'DM Sans',sans-serif",
                        opacity: isActing ? 0.6 : 1, transition:"all 0.18s",
                      }}
                    >
                      {isActing === "rejecting" ? "Rejecting…" : "✕ Reject"}
                    </button>
                  </div>
                ) : (
                  <span style={{
                    padding:"5px 14px", borderRadius:"20px", fontSize:"12px",
                    fontWeight:"700", fontFamily:"'DM Sans',sans-serif", textTransform:"capitalize",
                    background: filter === "approved" ? "rgba(46,139,87,0.09)" : "rgba(200,97,74,0.09)",
                    color:      filter === "approved" ? "#2e8b57"              : TERRA,
                    border:`1px solid ${filter === "approved" ? "rgba(46,139,87,0.2)" : "rgba(200,97,74,0.2)"}`,
                  }}>
                    {filter === "approved" ? "✓ " : "✕ "}{filter}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default LibrarianBorrowRequests;