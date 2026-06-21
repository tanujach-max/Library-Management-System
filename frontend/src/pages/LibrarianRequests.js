// frontend/src/pages/LibrarianRequests.js
import { useEffect, useState, useCallback } from "react";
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
};

function LibrarianRequests() {
  const token = localStorage.getItem("token");

  const [requests, setRequests]           = useState([]);
  const [members, setMembers]             = useState([]);
  const [books, setBooks]                 = useState([]);
  const [selectedMember, setSelectedMember] = useState("");
  const [selectedBook, setSelectedBook]   = useState("");
  const [creating, setCreating]           = useState(false);

  const fetchRequests = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/books/borrow-requests?status=pending", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRequests(res.data);
    } catch (err) { console.error("Fetch requests error:", err); }
  }, [token]);

  const fetchMembers = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMembers(res.data.filter((u) => u.role === "user"));
    } catch (err) { console.error("Fetch members error:", err); }
  }, [token]);

  const fetchBooks = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/books", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBooks(res.data);
    } catch (err) { console.error("Fetch books error:", err); }
  }, [token]);

  useEffect(() => {
    fetchRequests();
    fetchMembers();
    fetchBooks();
  }, [fetchRequests, fetchMembers, fetchBooks]);

  const approveRequest = async (id) => {
    try {
      await axios.post(`http://localhost:5000/api/books/approve-request/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Request Approved");
      fetchRequests();
    } catch (err) { alert(err.response?.data?.message || "Approval failed"); }
  };

  const rejectRequest = async (id) => {
    try {
      await axios.post(`http://localhost:5000/api/books/reject-request/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Request Rejected");
      fetchRequests();
    } catch (err) { alert(err.response?.data?.message || "Reject failed"); }
  };

  const createBorrowRequest = async () => {
    if (!selectedMember || !selectedBook) { alert("Please select both a user and a book"); return; }
    setCreating(true);
    try {
      await axios.post(
        "http://localhost:5000/api/books/borrow-request",
        { user_id: selectedMember, book_id: selectedBook },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Borrow request created — approve it above");
      setSelectedMember(""); setSelectedBook("");
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create request");
    } finally {
      setCreating(false);
    }
  };

  const selectStyle = {
    flex: 1, minWidth: "220px",
    padding: "10px 14px",
    background: C.creamDark,
    border: `1px solid ${C.creamDeep}`,
    borderRadius: "9px",
    color: C.text,
    fontSize: "13.5px",
    outline: "none",
    fontFamily: "'DM Sans',sans-serif",
    appearance: "none",
    cursor: "pointer",
  };

  return (
    <div style={{ fontFamily: "'DM Sans','Segoe UI',sans-serif", color: C.text }}>

      {/* ── PAGE HEADER ── */}
      <div style={{ marginBottom: "32px" }}>
        <p style={{ color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase", margin: "0 0 6px" }}>
          Operations
        </p>
        <h1 style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: "28px", fontWeight: "800", color: C.brown, margin: "0 0 5px" }}>
          Borrow Requests
        </h1>
        <p style={{ color: C.textMuted, fontSize: "13.5px", margin: 0 }}>
          Review pending requests and issue books to members
        </p>
      </div>

      {/* ══════════════════════════════
          SECTION 1 — PENDING REQUESTS
      ══════════════════════════════ */}
      <div style={{ marginBottom: "36px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" }}>
          <p style={{ color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase", margin: 0 }}>
            Pending Requests
          </p>
          <span style={{
            background: requests.length > 0 ? C.coralPale : C.creamDark,
            color: requests.length > 0 ? C.coral : C.textMuted,
            border: `1px solid ${requests.length > 0 ? C.coralLight : C.creamDeep}`,
            fontSize: "11px", fontWeight: "700",
            padding: "2px 9px", borderRadius: "20px",
          }}>
            {requests.length}
          </span>
        </div>

        {requests.length === 0 ? (
          <div style={{
            background: C.cream, border: `1px solid ${C.creamDeep}`,
            borderRadius: "14px", padding: "48px", textAlign: "center",
            boxShadow: "0 1px 6px rgba(74,55,40,0.05)",
          }}>
            <div style={{
              width: "52px", height: "52px", borderRadius: "50%",
              background: C.sagePale, border: `1px solid ${C.sageLight}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 16px", fontSize: "22px",
            }}>📬</div>
            <p style={{ color: C.brown, fontWeight: "600", fontSize: "15px", margin: "0 0 5px" }}>
              All caught up!
            </p>
            <p style={{ color: C.textMuted, fontSize: "13px", margin: 0 }}>
              No pending borrow requests right now.
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {requests.map((r) => (
              <div
                key={r.id}
                style={{
                  background: C.cream,
                  border: `1px solid ${C.creamDeep}`,
                  borderLeft: `3px solid ${C.sage}`,
                  borderRadius: "12px",
                  padding: "18px 22px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "16px",
                  flexWrap: "wrap",
                  boxShadow: "0 1px 6px rgba(74,55,40,0.05)",
                  transition: "box-shadow 0.15s",
                }}
                onMouseEnter={(e) => e.currentTarget.style.boxShadow = "0 3px 14px rgba(74,55,40,0.1)"}
                onMouseLeave={(e) => e.currentTarget.style.boxShadow = "0 1px 6px rgba(74,55,40,0.05)"}
              >
                <div>
                  <p style={{ margin: "0 0 5px", fontSize: "14px", lineHeight: 1.5 }}>
                    <span style={{ color: C.sage, fontWeight: "700" }}>{r.user_email}</span>
                    <span style={{ color: C.textMid }}> requested </span>
                    <span style={{ color: C.brown, fontWeight: "700" }}>{r.book_title}</span>
                  </p>
                  {r.request_date && (
                    <p style={{ color: C.textMuted, fontSize: "12px", margin: 0 }}>
                      {new Date(r.request_date).toLocaleString()}
                    </p>
                  )}
                </div>
                <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
                  <button
                    onClick={() => approveRequest(r.id)}
                    style={{
                      padding: "8px 18px",
                      background: C.sage, border: "none",
                      borderRadius: "8px", color: "#fff",
                      fontWeight: "600", fontSize: "13px",
                      cursor: "pointer", transition: "all 0.15s",
                      fontFamily: "'DM Sans',sans-serif",
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = C.brown}
                    onMouseLeave={(e) => e.currentTarget.style.background = C.sage}
                  >Approve</button>
                  <button
                    onClick={() => rejectRequest(r.id)}
                    style={{
                      padding: "8px 18px",
                      background: C.coralPale,
                      border: `1px solid ${C.coralLight}`,
                      borderRadius: "8px", color: C.coral,
                      fontWeight: "600", fontSize: "13px",
                      cursor: "pointer", transition: "all 0.15s",
                      fontFamily: "'DM Sans',sans-serif",
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = C.coral; e.currentTarget.style.color = "#fff"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = C.coralPale; e.currentTarget.style.color = C.coral; }}
                  >Reject</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ══════════════════════════════
          SECTION 2 — ISSUE BOOK
      ══════════════════════════════ */}
      <div style={{
        background: C.cream,
        border: `1px solid ${C.creamDeep}`,
        borderRadius: "16px",
        padding: "28px",
        boxShadow: "0 1px 6px rgba(74,55,40,0.05)",
      }}>
        {/* Section header */}
        <div style={{ marginBottom: "22px" }}>
          <p style={{ color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase", margin: "0 0 6px" }}>
            Issue Book
          </p>
          <h2 style={{ fontFamily: "'Playfair Display',Georgia,serif", color: C.brown, fontSize: "20px", fontWeight: "700", margin: 0 }}>
            Create a Borrow Request for a Member
          </h2>
        </div>

        {/* Form row */}
        <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", alignItems: "flex-end" }}>

          {/* Member select */}
          <div style={{ flex: 1, minWidth: "220px" }}>
            <label style={{ display: "block", color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "6px" }}>
              Select Member
            </label>
            <select
              value={selectedMember}
              onChange={(e) => setSelectedMember(e.target.value)}
              style={selectStyle}
              onFocus={(e) => { e.target.style.borderColor = C.sageLight; e.target.style.boxShadow = "0 0 0 3px rgba(95,122,110,0.08)"; }}
              onBlur={(e)  => { e.target.style.borderColor = C.creamDeep; e.target.style.boxShadow = "none"; }}
            >
              <option value="">— Select Member —</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.email}</option>
              ))}
            </select>
          </div>

          {/* Book select */}
          <div style={{ flex: 1, minWidth: "220px" }}>
            <label style={{ display: "block", color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "6px" }}>
              Select Book
            </label>
            <select
              value={selectedBook}
              onChange={(e) => setSelectedBook(e.target.value)}
              style={selectStyle}
              onFocus={(e) => { e.target.style.borderColor = C.sageLight; e.target.style.boxShadow = "0 0 0 3px rgba(95,122,110,0.08)"; }}
              onBlur={(e)  => { e.target.style.borderColor = C.creamDeep; e.target.style.boxShadow = "none"; }}
            >
              <option value="">— Select Book —</option>
              {books.map((b) => (
                <option key={b.id} value={b.id} disabled={b.available_copies === 0}>
                  {b.title} — {b.available_copies > 0 ? `${b.available_copies} available` : "Not available"}
                </option>
              ))}
            </select>
          </div>

          {/* Submit button */}
          <button
            onClick={createBorrowRequest}
            disabled={creating}
            style={{
              padding: "10px 26px",
              background: creating ? C.sand : C.sage,
              border: "none", borderRadius: "9px",
              color: "#fff", fontWeight: "600", fontSize: "14px",
              cursor: creating ? "not-allowed" : "pointer",
              transition: "all 0.18s",
              fontFamily: "'DM Sans',sans-serif",
              whiteSpace: "nowrap",
              boxShadow: "0 2px 10px rgba(95,122,110,0.25)",
            }}
            onMouseEnter={(e) => { if (!creating) { e.currentTarget.style.background = C.brown; e.currentTarget.style.transform = "translateY(-1px)"; }}}
            onMouseLeave={(e) => { if (!creating) { e.currentTarget.style.background = C.sage; e.currentTarget.style.transform = "translateY(0)"; }}}
          >
            {creating ? "Creating…" : "Create Request →"}
          </button>
        </div>

        {/* Info tip */}
        <p style={{
          color: C.textMuted, fontSize: "12px",
          marginTop: "16px", padding: "11px 14px",
          background: C.sagePale, border: `1px solid ${C.sageLight}`,
          borderRadius: "8px", lineHeight: 1.6,
        }}>
          💡 The request will appear in <strong style={{ color: C.sage }}>Pending Requests</strong> above — approve it there to officially issue the book to the member.
        </p>
      </div>
    </div>
  );
}

export default LibrarianRequests;