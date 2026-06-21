// frontend/src/pages/IssueBookPage.js
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// ── Theme tokens ─────────────────────────────────────────────────────
const TERRA   = "#c8614a";
const TERRA2  = "#a04030";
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

const selectStyle = (val) => ({
  width:"100%", padding:"12px 14px", background:CREAM,
  border:`1.5px solid ${val ? SAGE : BORDER}`, borderRadius:"9px",
  color: val ? INK : SOFT, fontSize:"14px",
  fontFamily:"'DM Sans',sans-serif", boxSizing:"border-box",
  transition:"all 0.18s", outline:"none", cursor:"pointer",
  appearance:"none",
  backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(74,122,112,0.6)' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
  backgroundRepeat:"no-repeat", backgroundPosition:"right 14px center", paddingRight:"38px",
});

function IssueBookPage() {
  const navigate = useNavigate();
  const token    = localStorage.getItem("token");
  const role     = localStorage.getItem("role");

  const [members,       setMembers]       = useState([]);
  const [books,         setBooks]         = useState([]);
  const [memberId,      setMemberId]      = useState("");
  const [bookId,        setBookId]        = useState("");
  const [dueDatePreview,setDueDatePreview]= useState(null);
  const [submitting,    setSubmitting]    = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [membersRes, booksRes] = await Promise.all([
        axios.get("http://localhost:5000/api/members", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get("http://localhost:5000/api/books?availability=available", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      setMembers(membersRes.data);
      setBooks(booksRes.data);
    } catch (err) {
      console.log(err);
    }
  }, [token]);

  useEffect(() => {
    if (!token || (role !== "admin" && role !== "librarian")) navigate("/Dashboard");
    else fetchData();
  }, [token, role, navigate, fetchData]);

  useEffect(() => {
    if (memberId && bookId) {
      const d = new Date();
      d.setDate(d.getDate() + 7);
      setDueDatePreview(d.toLocaleDateString("en-IN", { day:"numeric", month:"long", year:"numeric" }));
    } else {
      setDueDatePreview(null);
    }
  }, [memberId, bookId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!memberId || !bookId) { alert("Select member and book"); return; }
    setSubmitting(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/issues/issue-book",
        { member_id: memberId, book_id: bookId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`Book issued. Due date: ${new Date(res.data.due_date).toLocaleDateString()}`);
      navigate("/Dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Issue failed");
    } finally {
      setSubmitting(false);
    }
  };

  // Derive selected member/book objects for preview
  const selectedMember = members.find((m) => String(m.id) === String(memberId));
  const selectedBook   = books.find((b)   => String(b.id) === String(bookId));

  return (
    <div style={{ minHeight:"100vh", background:CREAM, color:INK, padding:"40px 30px", fontFamily:"'DM Sans',sans-serif", boxSizing:"border-box" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        .ib-select:focus { border-color:${SAGE} !important; box-shadow:0 0 0 3px rgba(74,122,112,0.13) !important; }
        .back-btn:hover  { background:${SAGE_LT} !important; border-color:${SAGE} !important; color:${SAGE2} !important; }
        .issue-btn:hover:not(:disabled) { opacity:0.9; transform:translateY(-1px); box-shadow:0 8px 24px rgba(200,97,74,0.38) !important; }
      `}</style>

      {/* Back */}
      <button
        className="back-btn"
        onClick={() => navigate("/Dashboard")}
        style={{
          padding:"9px 18px", background:CARD_BG, border:`1px solid ${BORDER}`,
          borderRadius:"8px", color:MUTED, cursor:"pointer", fontSize:"14px",
          fontWeight:"500", fontFamily:"'DM Sans',sans-serif",
          marginBottom:"28px", transition:"all 0.18s",
        }}
      >
        ← Back to Dashboard
      </button>

      {/* Heading */}
      <div style={{ marginBottom:"28px" }}>
        <p style={{ color:SAGE2, fontSize:"11px", letterSpacing:"2px", textTransform:"uppercase", fontWeight:"700", margin:"0 0 6px" }}>
          Librarian Panel
        </p>
        <h1 style={{ color:INK, fontSize:"28px", fontWeight:"900", margin:"0 0 6px", fontFamily:"'Playfair Display',serif" }}>
          Issue Book
        </h1>
        <p style={{ color:MUTED, fontSize:"14px", margin:0 }}>
          Select a member and a book to issue. The due date is set automatically.
        </p>
      </div>

      <div style={{ maxWidth:"540px" }}>
        {/* Form card */}
        <div style={{
          background:CARD_BG, padding:"32px", borderRadius:"14px",
          border:`1px solid ${BORDER}`, boxShadow:"0 4px 20px rgba(74,122,112,0.08)",
          marginBottom:"16px",
        }}>
          <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:"20px" }}>

            {/* Member select */}
            <div>
              <label style={{ display:"block", color:SAGE, fontSize:"12px", marginBottom:"7px", fontWeight:"600", letterSpacing:"0.5px" }}>
                Select Member
              </label>
              <select
                className="ib-select"
                value={memberId}
                onChange={(e) => setMemberId(e.target.value)}
                style={selectStyle(memberId)}
              >
                <option value="">Choose a member…</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    #{m.id} · {m.name} ({m.plan_name})
                  </option>
                ))}
              </select>
            </div>

            {/* Book select */}
            <div>
              <label style={{ display:"block", color:SAGE, fontSize:"12px", marginBottom:"7px", fontWeight:"600", letterSpacing:"0.5px" }}>
                Select Book
              </label>
              <select
                className="ib-select"
                value={bookId}
                onChange={(e) => setBookId(e.target.value)}
                style={selectStyle(bookId)}
              >
                <option value="">Choose a book…</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} — {b.author} ({b.available_copies} left)
                  </option>
                ))}
              </select>
            </div>

            {/* Due date preview */}
            {dueDatePreview && (
              <div style={{
                display:"flex", alignItems:"center", gap:"12px",
                padding:"14px 16px", borderRadius:"10px",
                background:SAGE_LT, border:`1px solid ${BORDER}`,
              }}>
                <span style={{ fontSize:"20px" }}>📅</span>
                <div>
                  <p style={{ color:SAGE2, fontSize:"11px", fontWeight:"700", letterSpacing:"1px", textTransform:"uppercase", margin:"0 0 2px" }}>Due Date</p>
                  <p style={{ color:INK, fontSize:"15px", fontWeight:"700", margin:0 }}>{dueDatePreview}</p>
                </div>
              </div>
            )}

            <div style={{ borderTop:`1px solid ${BORDER}`, paddingTop:"4px" }}/>

            <button
              className="issue-btn"
              type="submit"
              disabled={submitting || !memberId || !bookId}
              style={{
                width:"100%", padding:"14px",
                background: (submitting || !memberId || !bookId) ? "#e8e0d5" : `linear-gradient(135deg, ${TERRA}, ${TERRA2})`,
                border:"none", borderRadius:"10px",
                color: (submitting || !memberId || !bookId) ? SOFT : "#fff",
                fontWeight:"700", fontSize:"15px",
                cursor: (submitting || !memberId || !bookId) ? "not-allowed" : "pointer",
                fontFamily:"'DM Sans',sans-serif",
                boxShadow: (submitting || !memberId || !bookId) ? "none" : "0 4px 16px rgba(200,97,74,0.28)",
                transition:"all 0.2s",
              }}
            >
              {submitting ? "Issuing…" : "📤 Issue Book"}
            </button>
          </form>
        </div>

        {/* Selection summary preview card */}
        {(selectedMember || selectedBook) && (
          <div style={{
            background:CARD_BG, padding:"20px 24px", borderRadius:"14px",
            border:`1px solid ${BORDER}`, boxShadow:"0 2px 8px rgba(74,122,112,0.06)",
          }}>
            <p style={{ color:SAGE2, fontSize:"11px", letterSpacing:"2px", textTransform:"uppercase", fontWeight:"700", margin:"0 0 14px" }}>
              Issue Summary
            </p>
            <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
              {selectedMember && (
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ color:MUTED, fontSize:"13px" }}>Member</span>
                  <span style={{ color:INK, fontSize:"13px", fontWeight:"600" }}>
                    {selectedMember.name}
                    <span style={{
                      marginLeft:"8px", padding:"2px 8px", borderRadius:"10px",
                      background:SAGE_LT, color:SAGE2, fontSize:"11px", fontWeight:"700",
                      border:`1px solid ${BORDER}`,
                    }}>{selectedMember.plan_name}</span>
                  </span>
                </div>
              )}
              {selectedBook && (
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ color:MUTED, fontSize:"13px" }}>Book</span>
                  <span style={{ color:INK, fontSize:"13px", fontWeight:"600", textAlign:"right", maxWidth:"60%" }}>
                    {selectedBook.title}
                    <span style={{ display:"block", color:SOFT, fontSize:"11px", fontWeight:"400" }}>{selectedBook.author}</span>
                  </span>
                </div>
              )}
              {dueDatePreview && (
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", borderTop:`1px solid ${BORDER}`, paddingTop:"10px", marginTop:"2px" }}>
                  <span style={{ color:MUTED, fontSize:"13px" }}>Due Date</span>
                  <span style={{ color:AMBER, fontSize:"13px", fontWeight:"700" }}>{dueDatePreview}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default IssueBookPage;