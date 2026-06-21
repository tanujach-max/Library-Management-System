// frontend/src/pages/LibrarianPanel.js
import { useEffect, useState, useCallback } from "react";
import { useLocation } from "react-router-dom";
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
  successPale:"#d4e6dc",
  warningPale:"#f5e8c8",
  warning:    "#b8860b",
};

function LibrarianPanel() {
  const token    = localStorage.getItem("token");
  const location = useLocation();

  const [requests, setRequests]         = useState([]);
  const [borrows, setBorrows]           = useState([]);
  const [users, setUsers]               = useState([]);
  const [books, setBooks]               = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedBook, setSelectedBook] = useState(location.state?.preselectedBook || "");
  const [activeTab, setActiveTab]       = useState("requests");

  const [showDueDateModal, setShowDueDateModal] = useState(false);
  const [selectedBorrow, setSelectedBorrow]     = useState(null);
  const [newDueDate, setNewDueDate]             = useState("");
  const [dueDateReason, setDueDateReason]       = useState("");
  const [savingDueDate, setSavingDueDate]       = useState(false);

  const fetchRequests = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/books/borrow-requests?status=pending", { headers: { Authorization: `Bearer ${token}` } });
      setRequests(res.data);
    } catch (err) { console.error(err); }
  }, [token]);

  const fetchBorrows = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/books/librarian-borrows", { headers: { Authorization: `Bearer ${token}` } });
      setBorrows(res.data);
    } catch (err) { console.error(err); }
  }, [token]);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/users", { headers: { Authorization: `Bearer ${token}` } });
      setUsers(res.data.filter((u) => u.role === "user"));
    } catch (err) { console.error(err); }
  }, [token]);

  const fetchBooks = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/books", { headers: { Authorization: `Bearer ${token}` } });
      setBooks(res.data);
    } catch (err) { console.error(err); }
  }, [token]);

  useEffect(() => {
    fetchRequests(); fetchBorrows(); fetchUsers(); fetchBooks();
  }, [fetchRequests, fetchBorrows, fetchUsers, fetchBooks]);

  const createRequest = async () => {
    if (!selectedUser || !selectedBook) { alert("Select both a user and a book"); return; }
    try {
      await axios.post("http://localhost:5000/api/books/borrow-request", { user_id: selectedUser, book_id: selectedBook }, { headers: { Authorization: `Bearer ${token}` } });
      alert("Request created! Approve it in Pending Requests.");
      setSelectedUser(""); setSelectedBook("");
      fetchRequests(); setActiveTab("requests");
    } catch (err) { alert(err.response?.data?.message || "Failed"); }
  };

  const approveRequest = async (id) => {
    try {
      await axios.post(`http://localhost:5000/api/books/approve-request/${id}`, {}, { headers: { Authorization: `Bearer ${token}` } });
      alert("Approved!"); fetchRequests(); fetchBorrows();
    } catch (err) { alert(err.response?.data?.message || "Failed"); }
  };

  const rejectRequest = async (id) => {
    try {
      await axios.post(`http://localhost:5000/api/books/reject-request/${id}`, {}, { headers: { Authorization: `Bearer ${token}` } });
      alert("Rejected."); fetchRequests();
    } catch (err) { alert(err.response?.data?.message || "Failed"); }
  };

  const returnBook = async (borrowId) => {
    try {
      const res = await axios.post("http://localhost:5000/api/books/return-book", { borrow_id: borrowId }, { headers: { Authorization: `Bearer ${token}` } });
      alert(res.data.message); fetchBorrows(); fetchBooks();
    } catch (err) { alert(err.response?.data?.message || "Failed"); }
  };

  const openDueDateModal = (borrow) => {
    setSelectedBorrow(borrow);
    setNewDueDate(new Date(borrow.due_date).toISOString().split("T")[0]);
    setDueDateReason("");
    setShowDueDateModal(true);
  };

  const saveDueDate = async () => {
    if (!newDueDate) { alert("Select a new due date"); return; }
    setSavingDueDate(true);
    try {
      const res = await axios.post(
        `http://localhost:5000/api/books/change-due-date/${selectedBorrow.id}`,
        { new_due_date: newDueDate, reason: dueDateReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`Due date updated!\nOld: ${new Date(res.data.old_due_date).toLocaleDateString()}\nNew: ${new Date(res.data.new_due_date).toLocaleDateString()}`);
      setShowDueDateModal(false);
      fetchBorrows();
    } catch (err) {
      alert(err.response?.data?.message || "Update failed");
    } finally {
      setSavingDueDate(false);
    }
  };

  const tabs = [
    { key: "requests", label: "Pending Requests", count: requests.length },
    { key: "issue",    label: "Issue Book",        count: null },
    { key: "borrows",  label: "All Borrows",       count: borrows.length },
  ];

  return (
    <div style={{ fontFamily:"'DM Sans','Segoe UI',sans-serif", color: C.text }}>

      {/* ── PAGE HEADER ── */}
      <div style={{ marginBottom: "28px" }}>
        <p style={{ color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase", margin: "0 0 6px" }}>Operations</p>
        <h1 style={{ fontFamily: "'Playfair Display',Georgia,serif", fontSize: "28px", fontWeight: "800", color: C.brown, margin: 0 }}>
          Librarian Panel
        </h1>
        <p style={{ color: C.textMuted, fontSize: "13.5px", margin: "5px 0 0" }}>Manage borrow requests, issue books, and track active borrows</p>
      </div>

      {/* ── TAB BAR ── */}
      <div style={{ display: "flex", gap: "6px", marginBottom: "28px", background: C.creamDark, border: `1px solid ${C.creamDeep}`, borderRadius: "12px", padding: "5px" }}>
        {tabs.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                display: "flex", alignItems: "center", gap: "7px",
                padding: "9px 20px", border: active ? `1px solid ${C.creamDeep}` : "1px solid transparent",
                borderRadius: "9px", cursor: "pointer",
                fontWeight: active ? "600" : "400", fontSize: "13.5px",
                background: active ? C.cream : "transparent",
                color: active ? C.sage : C.textMuted,
                boxShadow: active ? "0 1px 6px rgba(74,55,40,0.08)" : "none",
                transition: "all 0.15s", fontFamily: "'DM Sans',sans-serif",
              }}
            >
              {tab.label}
              {tab.count !== null && (
                <span style={{
                  background: active ? C.sagePale : C.creamDeep,
                  color: active ? C.sage : C.textMuted,
                  fontSize: "11px", fontWeight: "700",
                  padding: "1px 7px", borderRadius: "20px",
                  border: active ? `1px solid ${C.sageLight}` : "none",
                }}>
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ══════════════════════════════
          TAB: PENDING REQUESTS
      ══════════════════════════════ */}
      {activeTab === "requests" && (
        <div>
          <p style={{ color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase", margin: "0 0 16px" }}>
            Pending Borrow Requests
          </p>
          {requests.length === 0 ? (
            <div style={{ background: C.cream, border: `1px solid ${C.creamDeep}`, borderRadius: "14px", padding: "48px", textAlign: "center" }}>
              <div style={{ width: "52px", height: "52px", borderRadius: "50%", background: C.sagePale, border: `1px solid ${C.sageLight}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "22px" }}>📬</div>
              <p style={{ color: C.brown, fontWeight: "600", fontSize: "15px", margin: "0 0 5px" }}>All caught up!</p>
              <p style={{ color: C.textMuted, fontSize: "13px", margin: 0 }}>No pending borrow requests right now.</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {requests.map((r) => (
                <div key={r.id} style={{
                  background: C.cream, border: `1px solid ${C.creamDeep}`,
                  borderLeft: `3px solid ${C.sage}`,
                  borderRadius: "12px", padding: "18px 22px",
                  display: "flex", justifyContent: "space-between",
                  alignItems: "center", gap: "16px", flexWrap: "wrap",
                  boxShadow: "0 1px 6px rgba(74,55,40,0.06)",
                }}>
                  <div>
                    <p style={{ margin: "0 0 5px", fontSize: "14px" }}>
                      <span style={{ color: C.sage, fontWeight: "700" }}>{r.user_email}</span>
                      <span style={{ color: C.textMid }}> wants to borrow </span>
                      <span style={{ color: C.brown, fontWeight: "700" }}>{r.book_title}</span>
                    </p>
                    <p style={{ color: C.textMuted, fontSize: "12px", margin: 0 }}>
                      by {r.author} &nbsp;·&nbsp; {r.available_copies} copies available
                      {r.request_date && <> &nbsp;·&nbsp; {new Date(r.request_date).toLocaleString()}</>}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      onClick={() => approveRequest(r.id)}
                      style={{ padding: "8px 18px", background: C.sage, border: "none", borderRadius: "8px", color: "#fff", fontWeight: "600", fontSize: "13px", cursor: "pointer", transition: "all 0.15s", fontFamily: "'DM Sans',sans-serif" }}
                      onMouseEnter={(e) => e.currentTarget.style.background = C.brown}
                      onMouseLeave={(e) => e.currentTarget.style.background = C.sage}
                    >Approve</button>
                    <button
                      onClick={() => rejectRequest(r.id)}
                      style={{ padding: "8px 18px", background: C.coralPale, border: `1px solid ${C.coralLight}`, borderRadius: "8px", color: C.coral, fontWeight: "600", fontSize: "13px", cursor: "pointer", transition: "all 0.15s", fontFamily: "'DM Sans',sans-serif" }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = C.coral; e.currentTarget.style.color = "#fff"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = C.coralPale; e.currentTarget.style.color = C.coral; }}
                    >Reject</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ══════════════════════════════
          TAB: ISSUE BOOK
      ══════════════════════════════ */}
      {activeTab === "issue" && (
        <div style={{ background: C.cream, border: `1px solid ${C.creamDeep}`, borderRadius: "16px", padding: "28px", boxShadow: "0 1px 6px rgba(74,55,40,0.06)" }}>
          <p style={{ color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase", margin: "0 0 6px" }}>Issue Book</p>
          <h2 style={{ fontFamily: "'Playfair Display',Georgia,serif", color: C.brown, fontSize: "20px", fontWeight: "700", margin: "0 0 22px" }}>
            Create a Borrow Request for a Member
          </h2>

          <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", alignItems: "flex-end" }}>
            <div style={{ flex: 1, minWidth: "220px" }}>
              <label style={{ display: "block", color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "6px" }}>Select Member</label>
              <select
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                style={{ width: "100%", padding: "10px 14px", background: C.creamDark, border: `1px solid ${C.creamDeep}`, borderRadius: "9px", color: C.text, fontSize: "13.5px", outline: "none", fontFamily: "'DM Sans',sans-serif", appearance: "none", cursor: "pointer" }}
                onFocus={(e) => e.target.style.borderColor = C.sageLight}
                onBlur={(e) => e.target.style.borderColor = C.creamDeep}
              >
                <option value="">— Select Member —</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.email}</option>)}
              </select>
            </div>

            <div style={{ flex: 1, minWidth: "220px" }}>
              <label style={{ display: "block", color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "6px" }}>Select Book</label>
              <select
                value={selectedBook}
                onChange={(e) => setSelectedBook(e.target.value)}
                style={{ width: "100%", padding: "10px 14px", background: C.creamDark, border: `1px solid ${C.creamDeep}`, borderRadius: "9px", color: C.text, fontSize: "13.5px", outline: "none", fontFamily: "'DM Sans',sans-serif", appearance: "none", cursor: "pointer" }}
                onFocus={(e) => e.target.style.borderColor = C.sageLight}
                onBlur={(e) => e.target.style.borderColor = C.creamDeep}
              >
                <option value="">— Select Book —</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id} disabled={b.available_copies === 0}>
                    {b.title} — {b.available_copies > 0 ? `${b.available_copies} available` : "Not available"}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={createRequest}
              style={{ padding: "10px 26px", background: C.sage, border: "none", borderRadius: "9px", color: "#fff", fontWeight: "600", fontSize: "14px", cursor: "pointer", transition: "all 0.18s", fontFamily: "'DM Sans',sans-serif", whiteSpace: "nowrap", boxShadow: "0 2px 10px rgba(95,122,110,0.25)" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = C.brown; e.currentTarget.style.transform = "translateY(-1px)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = C.sage; e.currentTarget.style.transform = "translateY(0)"; }}
            >
              Create Request →
            </button>
          </div>

          <p style={{ color: C.textMuted, fontSize: "12px", marginTop: "16px", padding: "12px 14px", background: C.sagePale, border: `1px solid ${C.sageLight}`, borderRadius: "8px" }}>
            💡 The request will appear in <strong style={{ color: C.sage }}>Pending Requests</strong> — approve it there to officially issue the book.
          </p>
        </div>
      )}

      {/* ══════════════════════════════
          TAB: ALL BORROWS
      ══════════════════════════════ */}
      {activeTab === "borrows" && (
        <div>
          <p style={{ color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase", margin: "0 0 16px" }}>All Borrow Records</p>
          {borrows.length === 0 ? (
            <div style={{ background: C.cream, border: `1px solid ${C.creamDeep}`, borderRadius: "14px", padding: "48px", textAlign: "center" }}>
              <p style={{ color: C.textMuted, margin: 0 }}>No borrow records found.</p>
            </div>
          ) : (
            <div style={{ background: C.cream, border: `1px solid ${C.creamDeep}`, borderRadius: "14px", overflow: "hidden", boxShadow: "0 1px 6px rgba(74,55,40,0.06)" }}>
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13.5px" }}>
                  <thead>
                    <tr style={{ background: C.creamDark, borderBottom: `1px solid ${C.creamDeep}` }}>
                      {["Member","Book","Issued","Due Date","Fine","Status","Actions"].map((h) => (
                        <th key={h} style={{ padding: "13px 16px", textAlign: "left", color: C.textMuted, fontWeight: "700", fontSize: "10.5px", letterSpacing: "1.2px", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {borrows.map((b) => {
                      const isOverdue = b.status === "borrowed" && new Date(b.due_date) < new Date();
                      return (
                        <tr key={b.id} style={{ borderBottom: `1px solid ${C.creamDark}`, background: isOverdue ? "#fff8f7" : C.white, transition: "background 0.12s" }}
                          onMouseEnter={(e) => e.currentTarget.style.background = C.creamDark}
                          onMouseLeave={(e) => e.currentTarget.style.background = isOverdue ? "#fff8f7" : C.white}
                        >
                          <td style={{ padding: "13px 16px", color: C.textMid }}>{b.email}</td>
                          <td style={{ padding: "13px 16px", color: C.brown, fontWeight: "600" }}>{b.title}</td>
                          <td style={{ padding: "13px 16px", color: C.textMuted }}>{new Date(b.borrow_date).toLocaleDateString()}</td>
                          <td style={{ padding: "13px 16px" }}>
                            <span style={{ color: isOverdue ? C.coral : C.textMid, fontWeight: isOverdue ? "600" : "400" }}>
                              {new Date(b.due_date).toLocaleDateString()}
                            </span>
                            {isOverdue && <span style={{ display: "block", fontSize: "10.5px", color: C.coral, fontWeight: "600", marginTop: "2px" }}>Overdue</span>}
                          </td>
                          <td style={{ padding: "13px 16px" }}>
                            <span style={{ color: b.fine > 0 ? C.warning : C.sage, fontWeight: "600" }}>
                              ₹{b.fine || 0}
                            </span>
                          </td>
                          <td style={{ padding: "13px 16px" }}>
                            {b.status === "returned" ? (
                              <span style={{ background: C.creamDark, color: C.textMuted, padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", border: `1px solid ${C.creamDeep}` }}>Returned</span>
                            ) : isOverdue ? (
                              <span style={{ background: C.coralPale, color: C.coral, padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", border: `1px solid ${C.coralLight}` }}>Overdue</span>
                            ) : (
                              <span style={{ background: C.sagePale, color: C.sage, padding: "3px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: "600", border: `1px solid ${C.sageLight}` }}>Active</span>
                            )}
                          </td>
                          <td style={{ padding: "13px 16px" }}>
                            {b.status === "borrowed" && (
                              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                <button
                                  onClick={() => returnBook(b.id)}
                                  style={{ padding: "6px 12px", background: C.sagePale, border: `1px solid ${C.sageLight}`, borderRadius: "7px", color: C.sage, fontWeight: "600", fontSize: "12px", cursor: "pointer", transition: "all 0.15s", fontFamily: "'DM Sans',sans-serif", whiteSpace: "nowrap" }}
                                  onMouseEnter={(e) => { e.currentTarget.style.background = C.sage; e.currentTarget.style.color = "#fff"; }}
                                  onMouseLeave={(e) => { e.currentTarget.style.background = C.sagePale; e.currentTarget.style.color = C.sage; }}
                                >Return</button>
                                <button
                                  onClick={() => openDueDateModal(b)}
                                  style={{ padding: "6px 12px", background: C.creamDark, border: `1px solid ${C.creamDeep}`, borderRadius: "7px", color: C.textMid, fontWeight: "500", fontSize: "12px", cursor: "pointer", transition: "all 0.15s", fontFamily: "'DM Sans',sans-serif", whiteSpace: "nowrap" }}
                                  onMouseEnter={(e) => { e.currentTarget.style.background = C.sand; e.currentTarget.style.borderColor = C.sand; }}
                                  onMouseLeave={(e) => { e.currentTarget.style.background = C.creamDark; e.currentTarget.style.borderColor = C.creamDeep; }}
                                >Change Due Date</button>
                              </div>
                            )}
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
      )}

      {/* ══════════════════════════════
          DUE DATE MODAL
      ══════════════════════════════ */}
      {showDueDateModal && selectedBorrow && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(74,55,40,0.35)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "20px" }}>
          <div style={{ background: C.cream, border: `1px solid ${C.creamDeep}`, borderRadius: "20px", padding: "32px", width: "100%", maxWidth: "440px", boxShadow: "0 20px 60px rgba(74,55,40,0.2)", position: "relative" }}>

            {/* Top accent line */}
            <div style={{ position: "absolute", top: 0, left: "20%", right: "20%", height: "2px", background: `linear-gradient(90deg, transparent, ${C.sage}, transparent)`, borderRadius: "0 0 2px 2px" }} />

            <p style={{ color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase", margin: "0 0 6px" }}>Update</p>
            <h2 style={{ fontFamily: "'Playfair Display',Georgia,serif", color: C.brown, fontSize: "20px", fontWeight: "700", margin: "0 0 6px" }}>Change Due Date</h2>
            <p style={{ color: C.textMuted, fontSize: "13px", margin: "0 0 24px" }}>
              <span style={{ color: C.brown, fontWeight: "600" }}>{selectedBorrow.title}</span>
              {" "}borrowed by{" "}
              <span style={{ color: C.sage, fontWeight: "600" }}>{selectedBorrow.email}</span>
            </p>

            {/* Current due date */}
            <div style={{ background: C.coralPale, border: `1px solid ${C.coralLight}`, borderRadius: "10px", padding: "12px 16px", marginBottom: "18px" }}>
              <p style={{ color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase", margin: "0 0 4px" }}>Current Due Date</p>
              <p style={{ color: C.coral, fontWeight: "700", fontSize: "15px", margin: 0 }}>
                {new Date(selectedBorrow.due_date).toLocaleDateString()}
              </p>
            </div>

            {/* New due date */}
            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "6px" }}>New Due Date</label>
              <input
                type="date"
                value={newDueDate}
                min={new Date().toISOString().split("T")[0]}
                onChange={(e) => setNewDueDate(e.target.value)}
                style={{ width: "100%", padding: "10px 14px", background: C.creamDark, border: `1px solid ${C.creamDeep}`, borderRadius: "9px", color: C.text, fontSize: "14px", outline: "none", fontFamily: "'DM Sans',sans-serif", boxSizing: "border-box" }}
                onFocus={(e) => { e.target.style.borderColor = C.sageLight; e.target.style.boxShadow = "0 0 0 3px rgba(95,122,110,0.08)"; }}
                onBlur={(e)  => { e.target.style.borderColor = C.creamDeep; e.target.style.boxShadow = "none"; }}
              />
            </div>

            {/* Reason */}
            <div style={{ marginBottom: "24px" }}>
              <label style={{ display: "block", color: C.textMuted, fontSize: "11px", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase", marginBottom: "6px" }}>Reason (optional)</label>
              <input
                type="text"
                placeholder="e.g. Extended for exams, member request..."
                value={dueDateReason}
                onChange={(e) => setDueDateReason(e.target.value)}
                style={{ width: "100%", padding: "10px 14px", background: C.creamDark, border: `1px solid ${C.creamDeep}`, borderRadius: "9px", color: C.text, fontSize: "13.5px", outline: "none", fontFamily: "'DM Sans',sans-serif", boxSizing: "border-box" }}
                onFocus={(e) => { e.target.style.borderColor = C.sageLight; e.target.style.boxShadow = "0 0 0 3px rgba(95,122,110,0.08)"; }}
                onBlur={(e)  => { e.target.style.borderColor = C.creamDeep; e.target.style.boxShadow = "none"; }}
              />
            </div>

            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={saveDueDate}
                disabled={savingDueDate}
                style={{ flex: 1, padding: "12px", background: savingDueDate ? C.sand : C.sage, border: "none", borderRadius: "9px", fontWeight: "600", cursor: savingDueDate ? "not-allowed" : "pointer", color: "#fff", fontSize: "14px", fontFamily: "'DM Sans',sans-serif", transition: "all 0.18s", boxShadow: "0 2px 10px rgba(95,122,110,0.25)" }}
                onMouseEnter={(e) => { if (!savingDueDate) e.currentTarget.style.background = C.brown; }}
                onMouseLeave={(e) => { if (!savingDueDate) e.currentTarget.style.background = C.sage; }}
              >
                {savingDueDate ? "Saving…" : "Update Due Date"}
              </button>
              <button
                onClick={() => setShowDueDateModal(false)}
                style={{ padding: "12px 20px", background: "transparent", border: `1px solid ${C.creamDeep}`, borderRadius: "9px", color: C.textMid, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", transition: "all 0.15s" }}
                onMouseEnter={(e) => { e.currentTarget.style.background = C.creamDark; e.currentTarget.style.borderColor = C.sand; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = C.creamDeep; }}
              >Cancel</button>
            </div>

            <p style={{ color: C.textMuted, fontSize: "11px", marginTop: "14px", textAlign: "center" }}>
              The member will be notified of this change automatically.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default LibrarianPanel;