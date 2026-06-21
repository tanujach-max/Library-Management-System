// frontend/src/pages/Books.js
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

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

function Books() {
  const navigate = useNavigate();
  const token    = localStorage.getItem("token");
  const role     = (localStorage.getItem("role") || "").toLowerCase().trim();

  const [books,      setBooks]      = useState([]);
  const [search,     setSearch]     = useState("");
  const [loading,    setLoading]    = useState(true);
  const [imgErrors,  setImgErrors]  = useState({});
  const [requesting, setRequesting] = useState({});

  const fetchBooks = useCallback(() => {
    axios
      .get("http://localhost:5000/api/books", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setBooks(res.data))
      .catch((err) => console.error("Fetch books error:", err))
      .finally(() => setLoading(false));
  }, [token]);

  useEffect(() => { fetchBooks(); }, [fetchBooks]);

  const handleRequestBorrow = async (bookId, bookTitle) => {
    setRequesting((prev) => ({ ...prev, [bookId]: true }));
    try {
      await axios.post(
        "http://localhost:5000/api/books/user-borrow-request",
        { book_id: bookId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`Borrow request sent for "${bookTitle}"! A librarian will approve it soon.`);
    } catch (err) {
      alert(err.response?.data?.message || "Request failed. Please try again.");
    } finally {
      setRequesting((prev) => ({ ...prev, [bookId]: false }));
    }
  };

  const filteredBooks = books.filter(
    (b) =>
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase())
  );

  const getCover = (book) => {
    if (imgErrors[book.id]) return null;
    return COVER_MAP[book.title] || book.image_url || null;
  };

  const isUser  = role === "user";
  const isStaff = role === "librarian" || role === "admin";

  const roleMeta = {
    admin:     { color: "#c0392b", bg: "#fee2e2", border: "#fca5a5" },
    librarian: { color: "#2563eb", bg: "#dbeafe", border: "#93c5fd" },
    user:      { color: "#059669", bg: "#d1fae5", border: "#6ee7b7" },
  };
  const rm = roleMeta[role] || roleMeta.user;

  return (
    <div style={{ fontFamily: "'Outfit', 'Segoe UI', sans-serif" }}>

      {/* ── PAGE HEADER ── */}
      <div style={{ marginBottom: "26px" }}>
        <p style={{ color: "#c0392b", fontSize: "11px", letterSpacing: "2.5px", textTransform: "uppercase", fontWeight: "700", margin: "0 0 6px", fontFamily: "'Outfit', sans-serif" }}>
          LIBRARIO
        </p>
        <h1 style={{ color: "#1e293b", fontSize: "28px", fontFamily: "'Syne', Georgia, sans-serif", fontWeight: "800", margin: "0 0 4px", letterSpacing: "-0.3px" }}>
          Library Books
        </h1>
        <p style={{ color: "#64748b", fontSize: "13px", margin: 0 }}>
          {books.length > 0 ? `${books.length} books in the collection` : "Browse your library"}
        </p>
      </div>

      {/* ── TOOLBAR ── */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap", alignItems: "center" }}>
        <button
          style={{ ...toolBtn, background: "#fff", border: "1px solid #e2e8f0", color: "#475569" }}
          onClick={() => navigate("/Dashboard")}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#fca5a5"; e.currentTarget.style.color = "#c0392b"; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.color = "#475569"; }}
        >
          ← Dashboard
        </button>

        {/* Search */}
        <div style={{ position: "relative", flex: 1, minWidth: "220px", maxWidth: "360px" }}>
          <svg style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", width: "15px", height: "15px", color: "#94a3b8", pointerEvents: "none" }}
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            placeholder="Search by title or author…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%", padding: "10px 14px 10px 38px",
              background: "#ffffff", border: "1px solid #e2e8f0",
              borderRadius: "8px", color: "#1e293b", fontSize: "13px",
              fontFamily: "inherit", boxSizing: "border-box",
              outline: "none", transition: "border-color 0.15s",
            }}
            onFocus={(e) => e.target.style.borderColor = "#fca5a5"}
            onBlur={(e)  => e.target.style.borderColor = "#e2e8f0"}
          />
        </div>

        {isStaff && (
          <button
            style={{ ...toolBtn, background: "linear-gradient(135deg, #1a4d3a, #2d6a4f)", color: "#fff", border: "none", boxShadow: "0 3px 10px rgba(26,77,58,0.25)" }}
            onClick={() => navigate("/librarian-panel")}
            onMouseEnter={(e) => e.currentTarget.style.boxShadow = "0 6px 18px rgba(26,77,58,0.35)"}
            onMouseLeave={(e) => e.currentTarget.style.boxShadow = "0 3px 10px rgba(26,77,58,0.25)"}
          >
            📤 Issue Book
          </button>
        )}
        {isStaff && (
          <button
            style={{ ...toolBtn, background: "linear-gradient(135deg, #c0392b, #922b21)", color: "#fff", border: "none", boxShadow: "0 3px 10px rgba(192,57,43,0.25)" }}
            onClick={() => navigate("/add-book")}
            onMouseEnter={(e) => e.currentTarget.style.boxShadow = "0 6px 18px rgba(192,57,43,0.4)"}
            onMouseLeave={(e) => e.currentTarget.style.boxShadow = "0 3px 10px rgba(192,57,43,0.25)"}
          >
            ➕ Add Book
          </button>
        )}
      </div>

      {/* Role badge */}
      <div style={{ marginBottom: "20px" }}>
        <span style={{
          display: "inline-block", padding: "3px 12px", borderRadius: "20px",
          background: rm.bg, color: rm.color, border: `1px solid ${rm.border}`,
          fontSize: "11px", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase",
        }}>
          {role || "unknown"}
        </span>
      </div>

      {/* ── CONTENT ── */}
      {loading ? (
        <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#64748b", padding: "40px 0" }}>
          <span style={{ fontSize: "20px" }}>📚</span>
          <span>Loading books…</span>
        </div>
      ) : filteredBooks.length === 0 ? (
        <div style={{ background: "#ffffff", border: "1px solid #fde8e8", borderRadius: "14px", padding: "60px", textAlign: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
          <p style={{ fontSize: "40px", margin: "0 0 12px" }}>🔍</p>
          <p style={{ color: "#475569", fontWeight: "600", margin: "0 0 4px" }}>No books found</p>
          <p style={{ color: "#94a3b8", fontSize: "13px", margin: 0 }}>Try adjusting your search.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: "20px" }}>
          {filteredBooks.map((book) => {
            const cover   = getCover(book);
            const isAvail = book.available_copies > 0;
            return (
              <div
                key={book.id}
                style={{
                  background: "#ffffff", borderRadius: "14px", overflow: "hidden",
                  border: "1px solid #fde8e8", display: "flex", flexDirection: "column",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                  transition: "all 0.22s ease",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 28px rgba(192,57,43,0.1)"; e.currentTarget.style.borderColor = "#fca5a5"; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.05)"; e.currentTarget.style.borderColor = "#fde8e8"; }}
              >
                {/* Cover */}
                <div
                  style={{ width: "100%", height: "240px", overflow: "hidden", background: "#fff5f5", cursor: "pointer", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
                  onClick={() => navigate(`/books/${book.id}`)}
                >
                  {cover ? (
                    <img
                      src={cover}
                      alt={book.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.3s ease" }}
                      loading="lazy"
                      onError={() => setImgErrors((prev) => ({ ...prev, [book.id]: true }))}
                      onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.04)"}
                      onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
                    />
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                      <span style={{ color: "#c0392b", fontSize: "28px", fontWeight: "700", fontFamily: "'Syne', sans-serif" }}>
                        {book.title.substring(0, 2).toUpperCase()}
                      </span>
                      <span style={{ color: "#94a3b8", fontSize: "11px" }}>No cover</span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div style={{ padding: "14px 14px 16px", display: "flex", flexDirection: "column", flex: 1 }}>
                  <h3
                    style={{ color: "#1e293b", fontSize: "14px", fontWeight: "700", margin: "0 0 4px", lineHeight: "1.35", cursor: "pointer" }}
                    onClick={() => navigate(`/books/${book.id}`)}
                  >
                    {book.title}
                  </h3>
                  <p style={{ color: "#64748b", fontSize: "12px", margin: "0 0 2px" }}>{book.author}</p>
                  <p style={{ color: "#94a3b8", fontSize: "11px", margin: "0 0 10px" }}>{book.category}</p>

                  {/* Availability badge */}
                  <span style={{
                    display: "inline-block", padding: "3px 10px", borderRadius: "20px",
                    fontSize: "11px", fontWeight: "700", marginBottom: "12px",
                    background: isAvail ? "#d1fae5" : "#fee2e2",
                    color:      isAvail ? "#065f46" : "#dc2626",
                    border:     `1px solid ${isAvail ? "#6ee7b7" : "#fca5a5"}`,
                  }}>
                    {isAvail ? `✅ ${book.available_copies} available` : "❌ Not available"}
                  </span>

                  {/* Action buttons */}
                  <div style={{ marginTop: "auto" }}>
                    {isUser && (
                      isAvail ? (
                        <button
                          disabled={requesting[book.id]}
                          onClick={() => handleRequestBorrow(book.id, book.title)}
                          style={{
                            width: "100%", padding: "9px 0",
                            background: requesting[book.id] ? "#f1f5f9" : "linear-gradient(135deg, #1a4d3a, #2d6a4f)",
                            border: "none", borderRadius: "8px",
                            color: requesting[book.id] ? "#94a3b8" : "#fff",
                            fontWeight: "600", fontSize: "13px",
                            cursor: requesting[book.id] ? "not-allowed" : "pointer",
                            fontFamily: "inherit",
                            boxShadow: requesting[book.id] ? "none" : "0 3px 10px rgba(26,77,58,0.22)",
                            transition: "all 0.18s",
                          }}
                          onMouseEnter={(e) => { if (!requesting[book.id]) e.currentTarget.style.boxShadow = "0 6px 18px rgba(26,77,58,0.35)"; }}
                          onMouseLeave={(e) => { if (!requesting[book.id]) e.currentTarget.style.boxShadow = "0 3px 10px rgba(26,77,58,0.22)"; }}
                        >
                          {requesting[book.id] ? "Sending…" : "📩 Request Borrow"}
                        </button>
                      ) : (
                        <p style={{ color: "#94a3b8", fontSize: "12px", margin: 0, textAlign: "center" }}>Currently unavailable</p>
                      )
                    )}

                    {isStaff && isAvail && (
                      <button
                        style={{
                          width: "100%", padding: "9px 0",
                          background: "linear-gradient(135deg, #1a4d3a, #2d6a4f)",
                          border: "none", borderRadius: "8px",
                          color: "#fff", fontWeight: "600", fontSize: "13px",
                          cursor: "pointer", fontFamily: "inherit",
                          boxShadow: "0 3px 10px rgba(26,77,58,0.22)",
                          transition: "all 0.18s",
                        }}
                        onClick={() => navigate("/librarian-panel", { state: { preselectedBook: book.id } })}
                        onMouseEnter={(e) => e.currentTarget.style.boxShadow = "0 6px 18px rgba(26,77,58,0.35)"}
                        onMouseLeave={(e) => e.currentTarget.style.boxShadow = "0 3px 10px rgba(26,77,58,0.22)"}
                      >
                        📤 Issue This Book
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const toolBtn = {
  padding: "10px 18px", borderRadius: "8px",
  cursor: "pointer", fontSize: "13px", fontWeight: "600",
  fontFamily: "'Outfit', sans-serif", transition: "all 0.18s",
  whiteSpace: "nowrap",
};

export default Books;