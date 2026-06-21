// frontend/src/pages/EditBook.js
import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

// ── Theme tokens ─────────────────────────────────────────────────────
const TERRA   = "#c8614a";
const TERRA2  = "#a04030";
const SAGE    = "#4a7a70";
const SAGE2   = "#3a6a60";
const SAGE_LT = "#eef5f2";
const CREAM   = "#faf7f2";
const INK     = "#2d2d2a";
const MUTED   = "#6a7e78";
const SOFT    = "#9aaa9e";
const BORDER  = "rgba(74,122,112,0.18)";
const CARD_BG = "#fff";

function EditBook() {
  const navigate = useNavigate();
  const { id }   = useParams();
  const token    = localStorage.getItem("token");

  const [formData, setFormData] = useState({ title:"", author:"", category:"", total_copies:"" });
  const [loading,  setLoading]  = useState(false);
  const [saving,   setSaving]   = useState(false);

  const fetchBook = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await axios.get("http://localhost:5000/api/books", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const book = res.data.find((b) => String(b.id) === String(id));
      if (book) {
        setFormData({
          title:        book.title,
          author:       book.author,
          category:     book.category,
          total_copies: book.total_copies,
        });
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }, [token, id]);

  useEffect(() => {
    if (!token) navigate("/Login");
    else fetchBook();
  }, [token, navigate, fetchBook]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put(
        `http://localhost:5000/api/books/update/${id}`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate("/Books");
    } catch (err) {
      console.log(err);
    } finally {
      setSaving(false);
    }
  };

  const fields = [
    { name:"title",        label:"Book Title",    placeholder:"e.g. The Alchemist",  type:"text"   },
    { name:"author",       label:"Author",        placeholder:"e.g. Paulo Coelho",   type:"text"   },
    { name:"category",     label:"Category",      placeholder:"e.g. Fiction",        type:"text"   },
    { name:"total_copies", label:"Total Copies",  placeholder:"e.g. 5",              type:"number" },
  ];

  return (
    <div style={{ minHeight:"100vh", background:CREAM, color:INK, padding:"40px 30px", fontFamily:"'DM Sans',sans-serif", boxSizing:"border-box" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        .edit-input:focus { border-color:${SAGE} !important; box-shadow:0 0 0 3px rgba(74,122,112,0.13) !important; outline:none; }
        .back-btn:hover   { background:${SAGE_LT} !important; border-color:${SAGE} !important; color:${SAGE2} !important; }
        .save-btn:hover:not(:disabled) { opacity:0.9; transform:translateY(-1px); box-shadow:0 8px 24px rgba(200,97,74,0.38) !important; }
      `}</style>

      {/* Back button */}
      <button
        className="back-btn"
        onClick={() => navigate("/Books")}
        style={{
          padding:"9px 18px", background:CARD_BG, border:`1px solid ${BORDER}`,
          borderRadius:"8px", color:MUTED, cursor:"pointer", fontSize:"14px",
          fontWeight:"500", fontFamily:"'DM Sans',sans-serif",
          marginBottom:"28px", transition:"all 0.18s",
        }}
      >
        ← Back to Books
      </button>

      {/* Page heading */}
      <div style={{ marginBottom:"28px" }}>
        <p style={{ color:SAGE2, fontSize:"11px", letterSpacing:"2px", textTransform:"uppercase", fontWeight:"700", margin:"0 0 6px" }}>
          Library Management
        </p>
        <h1 style={{ color:INK, fontSize:"28px", fontWeight:"900", margin:"0 0 6px", fontFamily:"'Playfair Display',serif" }}>
          Edit Book
        </h1>
        <p style={{ color:MUTED, fontSize:"14px", margin:0 }}>
          Update the details for this book in the catalog.
        </p>
      </div>

      {/* Form card */}
      <div style={{
        background:CARD_BG, padding:"32px", borderRadius:"14px",
        maxWidth:"500px", border:`1px solid ${BORDER}`,
        boxShadow:"0 4px 20px rgba(74,122,112,0.08)",
      }}>
        {loading ? (
          <div style={{ display:"flex", alignItems:"center", gap:"10px", color:MUTED, padding:"20px 0" }}>
            <span style={{ fontSize:"20px" }}>📚</span>
            <span>Loading book details…</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:"18px" }}>
            {fields.map(({ name, label, placeholder, type }) => (
              <div key={name}>
                <label style={{
                  display:"block", color:SAGE, fontSize:"12px",
                  marginBottom:"7px", fontWeight:"600",
                  letterSpacing:"0.5px", fontFamily:"'DM Sans',sans-serif",
                }}>
                  {label}
                </label>
                <input
                  className="edit-input"
                  type={type}
                  name={name}
                  value={formData[name]}
                  onChange={handleChange}
                  placeholder={placeholder}
                  required
                  style={{
                    width:"100%", padding:"12px 14px",
                    background:CREAM, border:`1.5px solid ${BORDER}`,
                    borderRadius:"9px", color:INK, fontSize:"14px",
                    fontFamily:"'DM Sans',sans-serif",
                    boxSizing:"border-box", transition:"all 0.18s",
                  }}
                />
              </div>
            ))}

            {/* Divider */}
            <div style={{ borderTop:`1px solid ${BORDER}`, margin:"4px 0" }} />

            {/* Action row */}
            <div style={{ display:"flex", gap:"10px" }}>
              <button
                type="button"
                onClick={() => navigate("/Books")}
                style={{
                  flex:1, padding:"13px", background:CARD_BG,
                  border:`1px solid ${BORDER}`, borderRadius:"9px",
                  color:MUTED, cursor:"pointer", fontSize:"14px",
                  fontWeight:"600", fontFamily:"'DM Sans',sans-serif",
                  transition:"all 0.18s",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = SAGE_LT; e.currentTarget.style.color = SAGE2; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = CARD_BG; e.currentTarget.style.color = MUTED; }}
              >
                Cancel
              </button>
              <button
                className="save-btn"
                type="submit"
                disabled={saving}
                style={{
                  flex:2, padding:"13px",
                  background: saving ? "#e8e0d5" : `linear-gradient(135deg, ${TERRA}, ${TERRA2})`,
                  border:"none", borderRadius:"9px",
                  color: saving ? SOFT : "#fff",
                  fontWeight:"700", fontSize:"15px",
                  cursor: saving ? "not-allowed" : "pointer",
                  fontFamily:"'DM Sans',sans-serif",
                  boxShadow: saving ? "none" : "0 4px 16px rgba(200,97,74,0.28)",
                  transition:"all 0.2s",
                }}
              >
                {saving ? "Saving…" : "✓ Update Book"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default EditBook;