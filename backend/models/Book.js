// frontend/src/pages/Books.js
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const COVER_MAP = {
  "The Alchemist":                           "https://covers.openlibrary.org/b/isbn/9780061122415-L.jpg",
  "1984":                                     "https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg",
  "To Kill a Mockingbird":                    "https://covers.openlibrary.org/b/isbn/9780061120084-L.jpg",
  "The Great Gatsby":                         "https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg",
  "Pride and Prejudice":                      "https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg",
  "Harry Potter and the Sorcerer's Stone":    "https://covers.openlibrary.org/b/isbn/9780439708180-L.jpg",
  "The Hobbit":                               "https://covers.openlibrary.org/b/isbn/9780261102217-L.jpg",
  "The Catcher in the Rye":                   "https://covers.openlibrary.org/b/isbn/9780316769174-L.jpg",
  "The Lord of the Rings":                    "https://covers.openlibrary.org/b/isbn/9780261102385-L.jpg",
  "The Da Vinci Code":                        "https://covers.openlibrary.org/b/isbn/9780385504201-L.jpg",
  "The Hunger Games":                         "https://covers.openlibrary.org/b/isbn/9780439023481-L.jpg",
  "The Book Thief":                           "https://covers.openlibrary.org/b/isbn/9780330426350-L.jpg",
  "The Kite Runner":                          "https://covers.openlibrary.org/b/isbn/9781526604736-L.jpg",
  "Life of Pi":                               "https://covers.openlibrary.org/b/isbn/9780857383181-L.jpg",
  "The Fault in Our Stars":                   "https://covers.openlibrary.org/b/isbn/9780525478812-L.jpg",
  "Gone Girl":                                "https://covers.openlibrary.org/b/isbn/9780297859383-L.jpg",
  "The Girl on the Train":                    "https://covers.openlibrary.org/b/isbn/9780857522320-L.jpg",
  "A Game of Thrones":                        "https://covers.openlibrary.org/b/isbn/9780006479888-L.jpg",
  "The Chronicles of Narnia":                 "https://covers.openlibrary.org/b/isbn/9780007117352-L.jpg",
  "Moby Dick":                                "https://covers.openlibrary.org/b/isbn/9780142437247-L.jpg",
  "War and Peace":                            "https://covers.openlibrary.org/b/isbn/9780199232765-L.jpg",
  "Crime and Punishment":                     "https://covers.openlibrary.org/b/isbn/9780140449136-L.jpg",
  "The Shining":                              "https://covers.openlibrary.org/b/isbn/9780450040184-L.jpg",
  "Dracula":                                  "https://covers.openlibrary.org/b/isbn/9780141439846-L.jpg",
  "Frankenstein":                             "https://covers.openlibrary.org/b/isbn/9780141439471-L.jpg",
  "The Little Prince":                        "https://covers.openlibrary.org/b/isbn/9781853261589-L.jpg",
  "Rich Dad Poor Dad":                        "https://covers.openlibrary.org/b/isbn/9781612680194-L.jpg",
  "Atomic Habits":                            "https://covers.openlibrary.org/b/isbn/9781847941831-L.jpg",
  "Think and Grow Rich":                      "https://covers.openlibrary.org/b/isbn/9781585424337-L.jpg",
  "The 7 Habits of Highly Effective People":  "https://covers.openlibrary.org/b/isbn/9781982137274-L.jpg",
};

function Books() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [imgErrors, setImgErrors] = useState({});
  const [requesting, setRequesting] = useState({}); // tracks per-book loading state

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

  // ✅ User sends a borrow request — librarian then approves it
  const handleRequestBorrow = async (bookId, bookTitle) => {
    setRequesting((prev) => ({ ...prev, [bookId]: true }));
    try {
      await axios.post(
        "http://localhost:5000/api/books/user-borrow-request",
        { book_id: bookId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`✅ Borrow request sent for "${bookTitle}"!\nA librarian will approve it soon.`);
    } catch (err) {
      alert(err.response?.data?.message || "Request failed. Please try again.");
    } finally {
      setRequesting((prev) => ({ ...prev, [bookId]: false }));
    }
  };

  const filteredBooks = books.filter(
    (book) =>
      book.title.toLowerCase().includes(search.toLowerCase()) ||
      book.author.toLowerCase().includes(search.toLowerCase())
  );

  const getCover = (book) => {
    if (imgErrors[book.id]) return null;
    return COVER_MAP[book.title] || book.image_url || null;
  };

  return (
    <div style={pageStyle}>
      <h1 style={titleStyle}>📚 Library Books</h1>

      <div style={toolbar}>
        <button style={backBtn} onClick={() => navigate("/Dashboard")}>
          ← Back to Dashboard
        </button>
        <input
          placeholder="Search by title or author..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={searchStyle}
        />
        {(role === "librarian" || role === "admin") && (
          <button
            style={{ ...backBtn, background: "#f5c518", color: "#000", fontWeight: "bold" }}
            onClick={() => navigate("/LibrarianPanel")}
          >
            📤 Issue Book to User
          </button>
        )}
      </div>

      {loading ? (
        <p style={{ color: "#aaa" }}>Loading books...</p>
      ) : filteredBooks.length === 0 ? (
        <p style={{ color: "#aaa" }}>No books found.</p>
      ) : (
        <div style={gridStyle}>
          {filteredBooks.map((book) => {
            const cover = getCover(book);
            return (
              <div key={book.id} style={cardStyle}>
                {/* Cover — click to view detail */}
                <div
                  style={imgWrapper}
                  onClick={() => navigate(`/Books/${book.id}`)}
                >
                  {cover ? (
                    <img
                      src={cover}
                      alt={book.title}
                      style={imageStyle}
                      loading="lazy"
                      onError={() => setImgErrors((prev) => ({ ...prev, [book.id]: true }))}
                    />
                  ) : (
                    <div style={placeholderStyle}>
                      <span style={{ color: "#f5c518", fontSize: "28px", fontWeight: "bold" }}>
                        {book.title.substring(0, 2).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>

                <h3 style={bookTitle}>{book.title}</h3>
                <p style={{ color: "#ccc", fontSize: "13px" }}>{book.author}</p>
                <p style={{ color: "#888", fontSize: "12px" }}>{book.category}</p>

                <p style={{
                  marginTop: "8px",
                  fontSize: "13px",
                  color: book.available_copies > 0 ? "#28a745" : "#dc3545",
                  fontWeight: "bold",
                }}>
                  {book.available_copies > 0
                    ? `✅ ${book.available_copies} copy(s) available`
                    : "❌ Not available"}
                </p>

                {/* ✅ USER: Request Borrow button */}
                {role === "user" && (
                  book.available_copies > 0 ? (
                    <button
                      style={{
                        ...actionBtn,
                        background: requesting[book.id] ? "#555" : "#1a3a5c",
                        color: requesting[book.id] ? "#aaa" : "#4A90E2",
                        border: "1px solid #4A90E2",
                      }}
                      onClick={() => handleRequestBorrow(book.id, book.title)}
                      disabled={requesting[book.id]}
                    >
                      {requesting[book.id] ? "Sending..." : "📩 Request Borrow"}
                    </button>
                  ) : (
                    <p style={{ color: "#555", fontSize: "12px", marginTop: "10px" }}>
                      Currently unavailable
                    </p>
                  )
                )}

                {/* LIBRARIAN/ADMIN: Issue directly */}
                {(role === "librarian" || role === "admin") && book.available_copies > 0 && (
                  <button
                    style={{ ...actionBtn, background: "#f5c518", color: "#000", border: "none" }}
                    onClick={() => navigate("/LibrarianPanel", { state: { preselectedBook: book.id } })}
                  >
                    Issue This Book
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const pageStyle = { background: "#0f0f0f", color: "white", minHeight: "100vh", padding: "40px" };
const titleStyle = { color: "#f5c518", marginBottom: "20px" };
const toolbar = { display: "flex", gap: "12px", marginBottom: "30px", flexWrap: "wrap", alignItems: "center" };
const backBtn = { padding: "10px 18px", background: "#333", border: "none", color: "white", borderRadius: "6px", cursor: "pointer", whiteSpace: "nowrap" };
const searchStyle = { padding: "10px", width: "260px", borderRadius: "6px", border: "1px solid #444", background: "#1a1a1a", color: "white" };
const gridStyle = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "25px" };
const cardStyle = { background: "#1a1a1a", padding: "15px", borderRadius: "10px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" };
const imgWrapper = { width: "100%", height: "260px", overflow: "hidden", borderRadius: "6px", background: "#111", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" };
const imageStyle = { width: "100%", height: "100%", objectFit: "cover" };
const placeholderStyle = { width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#1a1a2e" };
const bookTitle = { color: "#f5c518", marginTop: "10px", fontSize: "14px", minHeight: "38px" };
const actionBtn = { marginTop: "10px", padding: "9px 14px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold", width: "100%", fontSize: "13px" };

export default Books;