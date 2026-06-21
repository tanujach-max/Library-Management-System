// frontend/src/pages/BookDetailPage.js
import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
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

const COVER_MAP = {
  "The Alchemist":                           "https://covers.openlibrary.org/b/isbn/9780061122415-L.jpg",
  "1984":                                    "https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg",
  "To Kill a Mockingbird":                   "https://covers.openlibrary.org/b/isbn/9780061120084-L.jpg",
  "The Great Gatsby":                        "https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg",
  "Pride and Prejudice":                     "https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg",
  "Harry Potter and the Sorcerer's Stone":   "https://covers.openlibrary.org/b/isbn/9780439708180-L.jpg",
  "The Hobbit":                              "https://covers.openlibrary.org/b/isbn/9780261102217-L.jpg",
  "The Catcher in the Rye":                  "https://covers.openlibrary.org/b/isbn/9780316769174-L.jpg",
  "The Lord of the Rings":                   "https://covers.openlibrary.org/b/isbn/9780261102385-L.jpg",
  "The Da Vinci Code":                       "https://covers.openlibrary.org/b/isbn/9780385504201-L.jpg",
  "The Hunger Games":                        "https://covers.openlibrary.org/b/isbn/9780439023481-L.jpg",
  "The Book Thief":                          "https://covers.openlibrary.org/b/isbn/9780330426350-L.jpg",
  "The Kite Runner":                         "https://covers.openlibrary.org/b/isbn/9781526604736-L.jpg",
  "Life of Pi":                              "https://covers.openlibrary.org/b/isbn/9780857383181-L.jpg",
  "The Fault in Our Stars":                  "https://covers.openlibrary.org/b/isbn/9780525478812-L.jpg",
  "Gone Girl":                               "https://covers.openlibrary.org/b/isbn/9780297859383-L.jpg",
  "The Girl on the Train":                   "https://covers.openlibrary.org/b/isbn/9780857522320-L.jpg",
  "A Game of Thrones":                       "https://covers.openlibrary.org/b/isbn/9780006479888-L.jpg",
  "The Chronicles of Narnia":                "https://covers.openlibrary.org/b/isbn/9780007117352-L.jpg",
  "Moby Dick":                               "https://covers.openlibrary.org/b/isbn/9780142437247-L.jpg",
  "War and Peace":                           "https://covers.openlibrary.org/b/isbn/9780199232765-L.jpg",
  "Crime and Punishment":                    "https://covers.openlibrary.org/b/isbn/9780140449136-L.jpg",
  "The Shining":                             "https://covers.openlibrary.org/b/isbn/9780450040184-L.jpg",
  "Dracula":                                 "https://covers.openlibrary.org/b/isbn/9780141439846-L.jpg",
  "Frankenstein":                            "https://covers.openlibrary.org/b/isbn/9780141439471-L.jpg",
  "The Little Prince":                       "https://covers.openlibrary.org/b/isbn/9781853261589-L.jpg",
  "Rich Dad Poor Dad":                       "https://covers.openlibrary.org/b/isbn/9781612680194-L.jpg",
  "Atomic Habits":                           "https://covers.openlibrary.org/b/isbn/9781847941831-L.jpg",
  "Think and Grow Rich":                     "https://covers.openlibrary.org/b/isbn/9781585424337-L.jpg",
  "The 7 Habits of Highly Effective People": "https://covers.openlibrary.org/b/isbn/9781982137274-L.jpg",
};

function BookDetailPage() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const token    = localStorage.getItem("token");
  const role     = localStorage.getItem("role");

  const [book,         setBook]         = useState(null);
  const [recentBorrows,setRecentBorrows]= useState([]);
  const [loading,      setLoading]      = useState(true);

  const fetchBook = useCallback(async () => {
    try {
      const [bookRes, borrowRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/books/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        (role === "admin" || role === "librarian")
          ? axios.get(`http://localhost:5000/api/books/${id}/borrows`, {
              headers: { Authorization: `Bearer ${token}` },
            })
          : Promise.resolve({ data: [] }),
      ]);
      setBook(bookRes.data);
      setRecentBorrows(borrowRes.data);
    } catch (err) {
      console.error("Fetch book detail error:", err);
    } finally {
      setLoading(false);
    }
  }, [id, token, role]);

  useEffect(() => { fetchBook(); }, [fetchBook]);

  if (loading) return (
    <div style={pageStyle}>
      <p style={{ color: MUTED, fontFamily:"'DM Sans',sans-serif" }}>Loading…</p>
    </div>
  );
  if (!book) return (
    <div style={pageStyle}>
      <p style={{ color: MUTED, fontFamily:"'DM Sans',sans-serif" }}>Book not found.</p>
    </div>
  );

  const cover           = COVER_MAP[book.title] || book.image_url || null;
  const availabilityPct = Math.round((book.available_copies / book.total_copies) * 100);
  const isAvail         = book.available_copies > 0;
  const availColor      = availabilityPct > 50 ? "#2e8b57" : availabilityPct > 20 ? AMBER : TERRA;

  return (
    <div style={pageStyle}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');`}</style>

      {/* Back button */}
      <button
        style={backBtn}
        onMouseEnter={e => { e.currentTarget.style.background = SAGE_LT; e.currentTarget.style.borderColor = SAGE; e.currentTarget.style.color = SAGE2; }}
        onMouseLeave={e => { e.currentTarget.style.background = CARD_BG; e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.color = MUTED; }}
        onClick={() => navigate("/Books")}
      >
        ← Back to Books
      </button>

      <div style={detailGrid}>

        {/* ── LEFT: Cover + availability ── */}
        <div style={{ position:"sticky", top:"20px" }}>
          {cover ? (
            <img src={cover} alt={book.title} style={coverImg} loading="lazy" />
          ) : (
            <div style={coverPlaceholder}>
              <span style={{ color: SAGE, fontSize:"42px", fontFamily:"'Playfair Display',serif", fontWeight:"700" }}>
                {book.title.substring(0, 2).toUpperCase()}
              </span>
            </div>
          )}

          {/* Availability bar */}
          <div style={availBox}>
            <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"8px" }}>
              <span style={{ color:MUTED, fontSize:"13px", fontFamily:"'DM Sans',sans-serif", fontWeight:"500" }}>Availability</span>
              <span style={{ color: availColor, fontWeight:"700", fontSize:"13px", fontFamily:"'DM Sans',sans-serif" }}>
                {book.available_copies}/{book.total_copies}
              </span>
            </div>
            <div style={progressBg}>
              <div style={{ ...progressFill, width:`${availabilityPct}%`, background: availColor }} />
            </div>
            <p style={{ color: isAvail ? "#2e8b57" : TERRA, fontSize:"13px", marginTop:"10px", textAlign:"center", fontFamily:"'DM Sans',sans-serif", fontWeight:"600" }}>
              {isAvail
                ? `✅ ${book.available_copies} cop${book.available_copies > 1 ? "ies" : "y"} available`
                : "❌ Currently unavailable"}
            </p>
          </div>

          {/* Admin / librarian action buttons */}
          {(role === "admin" || role === "librarian") && (
            <div style={{ display:"flex", flexDirection:"column", gap:"10px", marginTop:"14px" }}>
              <button
                style={editBtn}
                onMouseEnter={e => { e.currentTarget.style.background = SAGE_LT; e.currentTarget.style.borderColor = SAGE; e.currentTarget.style.color = SAGE2; }}
                onMouseLeave={e => { e.currentTarget.style.background = CARD_BG; e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.color = MUTED; }}
                onClick={() => navigate(`/EditBook/${book.id}`)}
              >
                ✏️ Edit Book
              </button>
              {isAvail && (
                <button
                  style={issueBtn}
                  onMouseEnter={e => { e.currentTarget.style.background = SAGE2; e.currentTarget.style.boxShadow = "0 6px 20px rgba(58,106,96,0.35)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = SAGE;  e.currentTarget.style.boxShadow = "0 3px 12px rgba(74,122,112,0.25)"; }}
                  onClick={() => navigate("/LibrarianPanel", { state: { preselectedBook: book.id } })}
                >
                  📤 Issue This Book
                </button>
              )}
            </div>
          )}
        </div>

        {/* ── RIGHT: Details ── */}
        <div>
          {/* Title block */}
          <div style={{ marginBottom:"24px" }}>
            <span style={{
              display:"inline-block", padding:"4px 12px", borderRadius:"20px",
              background: SAGE_LT, color: SAGE2, fontSize:"11px",
              fontWeight:"700", letterSpacing:"1.5px", textTransform:"uppercase",
              fontFamily:"'DM Sans',sans-serif", marginBottom:"12px",
              border:`1px solid ${BORDER}`,
            }}>
              {book.category}
            </span>
            <h1 style={{ color:INK, marginBottom:"8px", fontSize:"30px", fontFamily:"'Playfair Display',serif", fontWeight:"900", lineHeight:1.15 }}>
              {book.title}
            </h1>
            <p style={{ color:MUTED, fontWeight:"400", marginBottom:"0", fontFamily:"'DM Sans',sans-serif", fontSize:"16px" }}>
              by <span style={{ color:SAGE, fontWeight:"600" }}>{book.author}</span>
            </p>
          </div>

          {/* Meta grid card */}
          <div style={metaCard}>
            {[
              { label:"Category",    value: book.category },
              { label:"Genre",       value: book.genre || "—" },
              { label:"Publisher",   value: book.publisher || "—" },
              { label:"Year",        value: book.publication_year || "—" },
              { label:"Language",    value: book.language || "—" },
              { label:"ISBN",        value: book.isbn || "—" },
              { label:"Total Copies",value: book.total_copies },
              {
                label:"Status",
                value: isAvail ? "Available" : "Not Available",
                valueColor: isAvail ? "#2e8b57" : TERRA,
              },
            ].map(({ label, value, valueColor }, i, arr) => (
              <div key={label} style={{
                display:"flex", justifyContent:"space-between", alignItems:"center",
                padding:"12px 18px",
                borderBottom: i < arr.length - 1 ? `1px solid ${BORDER}` : "none",
              }}>
                <span style={{ color:SOFT, fontSize:"13px", fontFamily:"'DM Sans',sans-serif", fontWeight:"500" }}>{label}</span>
                <span style={{ color: valueColor || INK, fontSize:"13px", fontFamily:"'DM Sans',sans-serif", fontWeight:"600" }}>{value}</span>
              </div>
            ))}
          </div>

          {/* Recent borrows table — admin/librarian only */}
          {(role === "admin" || role === "librarian") && recentBorrows.length > 0 && (
            <div style={{ marginTop:"32px" }}>
              <p style={{
                color:SAGE2, fontSize:"11px", letterSpacing:"2px", textTransform:"uppercase",
                margin:"0 0 14px", fontWeight:"700", fontFamily:"'DM Sans',sans-serif",
              }}>
                📋 Recent Borrows
              </p>
              <div style={{ background:CARD_BG, border:`1px solid ${BORDER}`, borderRadius:"12px", overflow:"hidden", boxShadow:"0 2px 8px rgba(74,122,112,0.06)" }}>
                <table style={{ width:"100%", borderCollapse:"collapse" }}>
                  <thead>
                    <tr style={{ background:SAGE_LT, borderBottom:`1px solid ${BORDER}` }}>
                      {["User","Issued","Due","Status"].map(h => (
                        <th key={h} style={{
                          padding:"11px 14px", textAlign:"left", color:SAGE2,
                          fontSize:"11px", fontWeight:"700", letterSpacing:"1px",
                          textTransform:"uppercase", fontFamily:"'DM Sans',sans-serif",
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recentBorrows.slice(0, 8).map((b, i) => {
                      const isOverdue = b.status === "borrowed" && new Date(b.due_date) < new Date();
                      return (
                        <tr key={b.id} style={{ borderBottom:`1px solid ${BORDER}`, background: i % 2 === 0 ? CARD_BG : CREAM }}>
                          <td style={tdStyle}>{b.email}</td>
                          <td style={tdStyle}>{new Date(b.borrow_date).toLocaleDateString()}</td>
                          <td style={{ ...tdStyle, color: isOverdue ? TERRA : INK, fontWeight: isOverdue ? "600" : "400" }}>
                            {new Date(b.due_date).toLocaleDateString()}
                          </td>
                          <td style={tdStyle}>
                            <span style={{
                              display:"inline-block",
                              padding:"3px 10px", borderRadius:"20px", fontSize:"12px", fontWeight:"600",
                              fontFamily:"'DM Sans',sans-serif",
                              background: b.status === "returned" ? "rgba(74,122,112,0.08)"
                                        : isOverdue              ? "rgba(200,97,74,0.1)"
                                        :                          "rgba(46,139,87,0.1)",
                              color:      b.status === "returned" ? SAGE
                                        : isOverdue              ? TERRA
                                        :                          "#2e8b57",
                              border: `1px solid ${
                                b.status === "returned" ? BORDER
                                : isOverdue             ? "rgba(200,97,74,0.2)"
                                :                         "rgba(46,139,87,0.2)"
                              }`,
                            }}>
                              {b.status === "returned" ? "Returned" : isOverdue ? "Overdue" : "Active"}
                            </span>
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
      </div>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────
const pageStyle = {
  minHeight:"100vh", background:CREAM, color:INK,
  padding:"36px 30px", fontFamily:"'DM Sans',sans-serif",
};
const backBtn = {
  padding:"9px 18px", background:CARD_BG,
  border:`1px solid ${BORDER}`, borderRadius:"8px",
  color:MUTED, cursor:"pointer", marginBottom:"28px",
  fontSize:"14px", fontWeight:"500", fontFamily:"'DM Sans',sans-serif",
  transition:"all 0.18s",
};
const detailGrid = {
  display:"grid", gridTemplateColumns:"280px 1fr",
  gap:"40px", alignItems:"start",
};
const coverImg = {
  width:"100%", borderRadius:"12px",
  boxShadow:"0 8px 32px rgba(74,122,112,0.18)",
};
const coverPlaceholder = {
  width:"100%", height:"380px",
  background:`linear-gradient(135deg, ${SAGE_LT}, #daeee8)`,
  border:`1px solid ${BORDER}`,
  borderRadius:"12px",
  display:"flex", alignItems:"center", justifyContent:"center",
};
const availBox = {
  background:CARD_BG, padding:"16px", borderRadius:"10px",
  marginTop:"14px", border:`1px solid ${BORDER}`,
  boxShadow:"0 2px 8px rgba(74,122,112,0.06)",
};
const progressBg = {
  background:"rgba(74,122,112,0.1)", borderRadius:"10px",
  height:"8px", overflow:"hidden",
};
const progressFill = { height:"100%", borderRadius:"10px", transition:"width 0.5s" };
const editBtn = {
  padding:"11px", background:CARD_BG,
  border:`1px solid ${BORDER}`, borderRadius:"8px",
  color:MUTED, cursor:"pointer", fontSize:"14px",
  fontFamily:"'DM Sans',sans-serif", fontWeight:"500",
  transition:"all 0.18s",
};
const issueBtn = {
  padding:"11px", background:SAGE, border:"none",
  borderRadius:"8px", color:"#fff", cursor:"pointer",
  fontWeight:"700", fontSize:"14px",
  fontFamily:"'DM Sans',sans-serif",
  boxShadow:"0 3px 12px rgba(74,122,112,0.25)",
  transition:"all 0.18s",
};
const metaCard = {
  background:CARD_BG, border:`1px solid ${BORDER}`,
  borderRadius:"12px", overflow:"hidden",
  boxShadow:"0 2px 8px rgba(74,122,112,0.06)",
};
const tdStyle = {
  padding:"10px 14px", color:INK, fontSize:"13px",
  fontFamily:"'DM Sans',sans-serif",
};

export default BookDetailPage;