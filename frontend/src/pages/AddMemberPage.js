// frontend/src/pages/AddBook.js
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// ── Sage palette (matches Dashboard) ─────────────────────────────────
const SAGE    = "#3d6b61";
const SAGE2   = "#2d5a50";
const SAGE3   = "#1e4a40";
const SAGE_LT = "#e4f0ec";
const SAGE_MD = "#c2ddd6";
const CREAM   = "#f4f9f7";
const INK     = "#1e3530";
const MUTED   = "#4a6b62";
const SOFT    = "#7a9e96";
const BORDER  = "rgba(61,107,97,0.2)";
const TERRA   = "#c8614a";

const CATEGORIES = [
  "Fiction", "Non-Fiction", "Science", "Technology", "History",
  "Biography", "Self-Help", "Mystery", "Fantasy", "Romance",
  "Horror", "Philosophy", "Business", "Children", "Other",
];

const labelStyle = {
  display: "block",
  color: SOFT,
  fontSize: "11px",
  fontWeight: "700",
  letterSpacing: "1.5px",
  textTransform: "uppercase",
  marginBottom: "8px",
};

const inputStyle = {
  width: "100%",
  padding: "12px 16px",
  background: "#fff",
  border: `1.5px solid ${BORDER}`,
  borderRadius: "10px",
  color: INK,
  fontSize: "14px",
  outline: "none",
  boxSizing: "border-box",
  transition: "border-color 0.2s, box-shadow 0.2s",
  fontFamily: "'DM Sans', sans-serif",
};

const selectStyle = {
  ...inputStyle,
  cursor: "pointer",
  appearance: "none",
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%233d6b61' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 14px center",
  backgroundSize: "12px",
  paddingRight: "40px",
};

function Field({ label, name, value, onChange, type = "text", placeholder, required, min, as, children }) {
  const handleFocus = (e) => {
    e.target.style.borderColor = SAGE;
    e.target.style.boxShadow = `0 0 0 3px rgba(61,107,97,0.12)`;
  };
  const handleBlur = (e) => {
    e.target.style.borderColor = BORDER;
    e.target.style.boxShadow = "none";
  };

  return (
    <div>
      <label style={labelStyle}>
        {label}{required && <span style={{ color: TERRA }}> *</span>}
      </label>
      {as === "select" ? (
        <select
          name={name} value={value} onChange={onChange}
          required={required}
          style={selectStyle}
          onFocus={handleFocus} onBlur={handleBlur}
        >
          {children}
        </select>
      ) : as === "textarea" ? (
        <textarea
          name={name} value={value} onChange={onChange}
          placeholder={placeholder} required={required}
          rows={3}
          style={{ ...inputStyle, resize: "vertical", fontFamily: "'DM Sans', sans-serif" }}
          onFocus={handleFocus} onBlur={handleBlur}
        />
      ) : (
        <input
          type={type} name={name} value={value} onChange={onChange}
          placeholder={placeholder} required={required} min={min}
          style={inputStyle}
          onFocus={handleFocus} onBlur={handleBlur}
        />
      )}
    </div>
  );
}

export default function AddBook() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    title: "", author: "", category: "", total_copies: "1",
    image_url: "", isbn: "", publisher: "", publication_year: "",
    language: "", genre: "", description: "",
  });

  const [loading, setLoading]       = useState(false);
  const [msg, setMsg]               = useState(null);
  const [previewErr, setPreviewErr] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (e.target.name === "image_url") setPreviewErr(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      await axios.post(
        "http://localhost:5000/api/books/add",
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg({ type: "success", text: `✅ "${formData.title}" added to the catalog successfully!` });
      setFormData({
        title: "", author: "", category: "", total_copies: "1",
        image_url: "", isbn: "", publisher: "", publication_year: "",
        language: "", genre: "", description: "",
      });
    } catch (err) {
      setMsg({ type: "error", text: "❌ " + (err.response?.data?.message || "Failed to add book") });
    } finally {
      setLoading(false);
    }
  };

  const showPreview = formData.image_url && !previewErr;

  return (
    <div style={{ maxWidth: "760px", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');`}</style>

      {/* Header */}
      <div style={{ marginBottom: "32px" }}>
        <p style={{ color: SAGE, fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", margin: "0 0 8px", fontWeight: "700" }}>
          📚 Library Management
        </p>
        <h1 style={{ color: INK, fontSize: "28px", fontWeight: "900", margin: "0 0 6px", lineHeight: 1.2, fontFamily: "'Playfair Display', serif" }}>
          Add New <span style={{ color: SAGE }}>Book</span>
        </h1>
        <p style={{ color: MUTED, fontSize: "14px", margin: "0 0 20px" }}>
          Fill in the details below to add a book to the catalog.
        </p>
        <button
          onClick={() => navigate("/books")}
          style={{ padding: "9px 18px", background: SAGE_LT, border: `1px solid ${BORDER}`, borderRadius: "8px", color: SAGE2, fontSize: "13px", cursor: "pointer", fontWeight: "600", transition: "all 0.2s" }}
          onMouseEnter={(e) => { e.target.style.background = SAGE_MD; e.target.style.borderColor = SAGE; }}
          onMouseLeave={(e) => { e.target.style.background = SAGE_LT; e.target.style.borderColor = BORDER; }}
        >
          ← Back to Books
        </button>
      </div>

      <form onSubmit={handleSubmit}>

        {/* ── COVER IMAGE ── */}
        <Section title="📷 Book Cover">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 140px", gap: "20px", alignItems: "start" }}>
            <Field
              label="Cover Image URL"
              name="image_url"
              value={formData.image_url}
              onChange={handleChange}
              placeholder="https://covers.openlibrary.org/b/isbn/..."
            />
            <div style={{ width: "140px", height: "100px", borderRadius: "10px", overflow: "hidden", background: SAGE_LT, border: `1.5px solid ${BORDER}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              {showPreview ? (
                <img src={formData.image_url} alt="Cover preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={() => setPreviewErr(true)} />
              ) : (
                <span style={{ fontSize: "28px", opacity: 0.35 }}>📖</span>
              )}
            </div>
          </div>
          <p style={{ color: SOFT, fontSize: "11px", margin: "8px 0 0" }}>
            Paste a direct image URL. Preview updates automatically. You can use{" "}
            <span style={{ color: SAGE, fontWeight: "600" }}>covers.openlibrary.org</span> for free covers.
          </p>
        </Section>

        {/* ── BASIC INFO ── */}
        <Section title="📝 Book Details">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <div style={{ gridColumn: "1 / -1" }}>
              <Field label="Book Title" name="title" value={formData.title} onChange={handleChange} placeholder="e.g. The Great Gatsby" required />
            </div>
            <Field label="Author" name="author" value={formData.author} onChange={handleChange} placeholder="e.g. F. Scott Fitzgerald" required />
            <Field label="Publisher" name="publisher" value={formData.publisher} onChange={handleChange} placeholder="e.g. Scribner" />
            <Field label="Category" name="category" value={formData.category} onChange={handleChange} as="select" required>
              <option value="">Select category...</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </Field>
            <Field label="Genre" name="genre" value={formData.genre} onChange={handleChange} placeholder="e.g. Classic Literature" />
            <Field label="Language" name="language" value={formData.language} onChange={handleChange} placeholder="e.g. English" />
            <Field label="Publication Year" name="publication_year" value={formData.publication_year} onChange={handleChange} type="number" placeholder="e.g. 1925" min="1000" />
            <div style={{ gridColumn: "1 / -1" }}>
              <Field label="Description" name="description" value={formData.description} onChange={handleChange} as="textarea" placeholder="Brief description of the book..." />
            </div>
          </div>
        </Section>

        {/* ── CATALOG INFO ── */}
        <Section title="🗂️ Catalog Info">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <Field label="ISBN" name="isbn" value={formData.isbn} onChange={handleChange} placeholder="978-0-..." />
            <Field label="Total Copies" name="total_copies" value={formData.total_copies} onChange={handleChange} type="number" min="1" required />
          </div>
        </Section>

        {/* Message */}
        {msg && (
          <div style={{
            padding: "14px 18px", borderRadius: "10px", fontSize: "14px", fontWeight: "600", marginBottom: "20px",
            background: msg.type === "success" ? "rgba(61,107,97,0.08)" : "rgba(200,97,74,0.08)",
            color: msg.type === "success" ? SAGE2 : TERRA,
            border: `1px solid ${msg.type === "success" ? "rgba(61,107,97,0.25)" : "rgba(200,97,74,0.25)"}`,
          }}>
            {msg.text}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%", padding: "15px",
            background: loading ? SAGE_LT : `linear-gradient(135deg, ${SAGE2}, ${SAGE})`,
            border: "none", borderRadius: "12px",
            color: loading ? SOFT : "#fff",
            fontWeight: "700", fontSize: "16px",
            cursor: loading ? "not-allowed" : "pointer",
            boxShadow: loading ? "none" : `0 4px 24px rgba(61,107,97,0.3)`,
            transition: "all 0.2s",
            fontFamily: "'DM Sans', sans-serif",
          }}
          onMouseEnter={(e) => { if (!loading) { e.target.style.background = `linear-gradient(135deg, ${SAGE3}, ${SAGE2})`; e.target.style.boxShadow = `0 6px 28px rgba(61,107,97,0.4)`; }}}
          onMouseLeave={(e) => { if (!loading) { e.target.style.background = `linear-gradient(135deg, ${SAGE2}, ${SAGE})`; e.target.style.boxShadow = `0 4px 24px rgba(61,107,97,0.3)`; }}}
        >
          {loading ? "Adding Book..." : "➕ Add Book to Catalog"}
        </button>

      </form>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{
      background: "#fff",
      border: `1px solid ${BORDER}`,
      borderRadius: "14px",
      padding: "24px",
      marginBottom: "20px",
      boxShadow: "0 2px 8px rgba(61,107,97,0.06)",
    }}>
      <p style={{
        color: SAGE2, fontSize: "11px", letterSpacing: "1.5px",
        textTransform: "uppercase", fontWeight: "700", margin: "0 0 20px",
        borderBottom: `1px solid ${SAGE_LT}`, paddingBottom: "12px",
      }}>
        {title}
      </p>
      {children}
    </div>
  );
}