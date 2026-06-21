// frontend/src/pages/CreateUserPage.js
import { useState } from "react";
import axios from "axios";

// ── Theme tokens ─────────────────────────────────────────────────────
const TERRA   = "#c8614a";
const TERRA2  = "#a04030";
const SAGE    = "#4a7a70";
const SAGE2   = "#3a6a60";
const SAGE_LT = "#eef5f2";
const AMBER   = "#b8823a";
const INK     = "#2d2d2a";
const MUTED   = "#6a7e78";
const SOFT    = "#9aaa9e";
const BORDER  = "rgba(74,122,112,0.18)";
const CARD_BG = "#fff";

const labelStyle = {
  display:"block", color:SAGE, fontSize:"12px", marginBottom:"7px",
  fontWeight:"600", letterSpacing:"0.5px", fontFamily:"'DM Sans',sans-serif",
};
const inputBase = {
  width:"100%", padding:"12px 14px", background:CARD_BG,
  border:`1px solid ${BORDER}`, borderRadius:"10px",
  color:INK, fontSize:"14px", outline:"none",
  boxSizing:"border-box", transition:"border-color 0.2s, box-shadow 0.2s",
  fontFamily:"'DM Sans',sans-serif",
};

function Field({ label, value, onChange, type = "text", placeholder }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <input
        type={type} value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={inputBase}
        onFocus={(e) => { e.target.style.borderColor = SAGE; e.target.style.boxShadow = "0 0 0 3px rgba(74,122,112,0.13)"; }}
        onBlur={(e)  => { e.target.style.borderColor = BORDER; e.target.style.boxShadow = "none"; }}
      />
    </div>
  );
}

export default function CreateUserPage() {
  const token = localStorage.getItem("token");

  const [form,    setForm]    = useState({ full_name:"", email:"", password:"", role:"user", phone:"" });
  const [loading, setLoading] = useState(false);
  const [msg,     setMsg]     = useState(null);
  const [showPw,  setShowPw]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.full_name || !form.email || !form.password)
      return setMsg({ type:"error", text:"Name, email and password are required." });
    if (form.password.length < 6)
      return setMsg({ type:"error", text:"Password must be at least 6 characters." });

    setLoading(true); setMsg(null);
    try {
      await axios.post(
        "http://localhost:5000/api/auth/admin-create-user",
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg({ type:"success", text:`✅ ${form.role.charAt(0).toUpperCase()+form.role.slice(1)} account created for ${form.email}` });
      setForm({ full_name:"", email:"", password:"", role:"user", phone:"" });
    } catch (err) {
      setMsg({ type:"error", text:"❌ " + (err.response?.data?.message || "Failed to create user") });
    } finally {
      setLoading(false);
    }
  };

  const isLibrarian = form.role === "librarian";

  return (
    <div style={{ maxWidth:"560px", fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');`}</style>

      {/* Header */}
      <div style={{ marginBottom:"28px" }}>
        <p style={{ color:SAGE2, fontSize:"11px", letterSpacing:"2px", textTransform:"uppercase", fontWeight:"700", margin:"0 0 6px" }}>Admin Panel</p>
        <h1 style={{ color:INK, fontSize:"26px", fontWeight:"900", margin:"0 0 6px", fontFamily:"'Playfair Display',serif" }}>
          Create User
        </h1>
        <p style={{ color:MUTED, fontSize:"14px", margin:0 }}>
          Create a new member or librarian account directly as admin.
        </p>
      </div>

      {/* Role selector */}
      <div style={{ display:"flex", gap:"10px", marginBottom:"20px" }}>
        {[
          { val:"user",      label:"👤 Member",    activeColor: TERRA  },
          { val:"librarian", label:"📚 Librarian",  activeColor: SAGE   },
        ].map(({ val, label, activeColor }) => (
          <button
            key={val}
            type="button"
            onClick={() => setForm((p) => ({ ...p, role: val }))}
            style={{
              flex:1, padding:"13px", border:"none", borderRadius:"12px",
              cursor:"pointer", fontSize:"14px", fontWeight:"700",
              fontFamily:"'DM Sans',sans-serif", transition:"all 0.2s",
              background: form.role === val ? activeColor : CARD_BG,
              color:       form.role === val ? "#fff"       : MUTED,
              boxShadow:   form.role === val ? `0 4px 14px ${activeColor}35` : "none",
              border:      form.role === val ? "none" : `1px solid ${BORDER}`,
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Info box */}
      <div style={{
        background: isLibrarian ? SAGE_LT : "rgba(200,97,74,0.06)",
        border:`1px solid ${isLibrarian ? BORDER : "rgba(200,97,74,0.2)"}`,
        borderLeft:`3px solid ${isLibrarian ? SAGE : TERRA}`,
        borderRadius:"10px", padding:"14px 18px", marginBottom:"26px",
      }}>
        <p style={{ color: isLibrarian ? SAGE2 : TERRA, fontSize:"13px", fontWeight:"700", margin:"0 0 4px" }}>
          {isLibrarian ? "📚 Librarian Account" : "👤 Member Account"}
        </p>
        <p style={{ color:MUTED, fontSize:"12px", margin:0, lineHeight:"1.65" }}>
          {isLibrarian
            ? "Librarians can approve/reject borrow requests, issue and return books, manage members, and view overdue reports."
            : "Members can browse books, request borrows, renew books, and manage their membership plan."
          }
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <div style={{ display:"flex", flexDirection:"column", gap:"16px" }}>
          <Field
            label="Full Name *" value={form.full_name}
            placeholder="e.g. Priya Sharma"
            onChange={(v) => setForm((p) => ({ ...p, full_name:v }))}
          />
          <Field
            label="Email Address *" value={form.email}
            type="email" placeholder="e.g. priya@example.com"
            onChange={(v) => setForm((p) => ({ ...p, email:v }))}
          />
          <Field
            label="Phone Number" value={form.phone}
            type="tel" placeholder="+91 9876543210"
            onChange={(v) => setForm((p) => ({ ...p, phone:v }))}
          />

          {/* Password with toggle */}
          <div>
            <label style={labelStyle}>Password *</label>
            <div style={{ position:"relative" }}>
              <input
                type={showPw ? "text" : "password"}
                value={form.password}
                onChange={(e) => setForm((p) => ({ ...p, password:e.target.value }))}
                placeholder="Min. 6 characters"
                style={{ ...inputBase, paddingRight:"44px" }}
                onFocus={(e) => { e.target.style.borderColor = SAGE; e.target.style.boxShadow = "0 0 0 3px rgba(74,122,112,0.13)"; }}
                onBlur={(e)  => { e.target.style.borderColor = BORDER; e.target.style.boxShadow = "none"; }}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                style={{ position:"absolute", right:"12px", top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:SOFT, fontSize:"15px", transition:"color 0.15s" }}
                onMouseEnter={(e) => e.currentTarget.style.color = SAGE}
                onMouseLeave={(e) => e.currentTarget.style.color = SOFT}
              >
                {showPw ? "🙈" : "👁️"}
              </button>
            </div>
            <p style={{ color:SOFT, fontSize:"11px", marginTop:"5px", fontFamily:"'DM Sans',sans-serif" }}>
              The user can change their password after first login from their Profile page.
            </p>
          </div>
        </div>

        {/* Feedback message */}
        {msg && (
          <div style={{
            margin:"20px 0 0", padding:"12px 16px", borderRadius:"10px",
            fontSize:"14px", fontWeight:"600", fontFamily:"'DM Sans',sans-serif",
            background: msg.type==="success" ? "rgba(74,122,112,0.08)" : "rgba(200,97,74,0.08)",
            color:      msg.type==="success" ? SAGE2                   : TERRA,
            border:`1px solid ${msg.type==="success" ? BORDER : "rgba(200,97,74,0.25)"}`,
          }}>
            {msg.text}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          style={{
            marginTop:"24px", width:"100%", padding:"14px",
            background: loading
              ? "#e8e0d5"
              : isLibrarian
                ? `linear-gradient(135deg, ${SAGE}, ${SAGE2})`
                : `linear-gradient(135deg, ${TERRA}, ${TERRA2})`,
            border:"none", borderRadius:"12px",
            color: loading ? SOFT : "#fff",
            fontWeight:"700", fontSize:"15px",
            cursor: loading ? "not-allowed" : "pointer",
            fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.3px",
            boxShadow: loading
              ? "none"
              : isLibrarian
                ? "0 4px 18px rgba(74,122,112,0.3)"
                : "0 4px 18px rgba(200,97,74,0.3)",
            transition:"all 0.2s",
          }}
          onMouseEnter={(e) => { if (!loading) { e.currentTarget.style.opacity="0.9"; e.currentTarget.style.transform="translateY(-1px)"; }}}
          onMouseLeave={(e) => { e.currentTarget.style.opacity="1"; e.currentTarget.style.transform="translateY(0)"; }}
        >
          {loading
            ? "Creating…"
            : `Create ${form.role.charAt(0).toUpperCase()+form.role.slice(1)} Account →`
          }
        </button>
      </form>
    </div>
  );
}