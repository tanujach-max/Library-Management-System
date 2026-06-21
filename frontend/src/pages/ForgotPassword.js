// frontend/src/pages/ForgotPassword.js
import { useState } from "react";
import { Link } from "react-router-dom";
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

function ForgotPassword() {
  const [email,     setEmail]     = useState("");
  const [message,   setMessage]   = useState("");
  const [msgType,   setMsgType]   = useState(""); // "success" | "error"
  const [loading,   setLoading]   = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setMessage("");
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/forgot-password",
        { email }
      );
      setMessage(res.data.message);
      setMsgType("success");
      setSubmitted(true);
    } catch (err) {
      setMessage(err.response?.data?.message || "Something went wrong. Please try again.");
      setMsgType("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight:"100vh",
      background:`linear-gradient(155deg, #eef5f2 0%, ${CREAM} 50%, #ede8e0 100%)`,
      display:"flex", justifyContent:"center", alignItems:"center",
      padding:"24px", fontFamily:"'DM Sans',sans-serif", position:"relative", overflow:"hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .fp-input:focus  { border-color:${SAGE} !important; box-shadow:0 0 0 3px rgba(74,122,112,0.13) !important; outline:none; }
        .fp-btn:hover:not(:disabled) { opacity:0.9; transform:translateY(-1px); box-shadow:0 8px 24px rgba(200,97,74,0.38) !important; }
      `}</style>

      {/* Botanical watermark blobs */}
      <svg style={{ position:"absolute", top:"-60px", right:"-60px", opacity:0.07, pointerEvents:"none" }} width="320" height="320" viewBox="0 0 200 200">
        <path d="M100 185 C35 165 15 100 32 38 C49,-24 155,-2 168,62 C181,126 165,205 100,185Z" fill={SAGE}/>
        <path d="M100 185 L103 32" stroke={SAGE2} strokeWidth="2" fill="none"/>
        <path d="M100 130 Q142 108 158 72" stroke={SAGE2} strokeWidth="1.5" fill="none"/>
        <path d="M100 100 Q58 78 42 42"   stroke={SAGE2} strokeWidth="1.5" fill="none"/>
      </svg>
      <svg style={{ position:"absolute", bottom:"-40px", left:"-40px", opacity:0.06, pointerEvents:"none" }} width="260" height="260" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="85" stroke={SAGE} strokeWidth="1.2" fill="none" strokeDasharray="6 9"/>
        <circle cx="100" cy="100" r="58" stroke={SAGE} strokeWidth="0.7" fill="none"/>
      </svg>

      {/* Card */}
      <div style={{
        background:CARD_BG, padding:"44px 40px", borderRadius:"18px",
        width:"100%", maxWidth:"400px",
        border:`1px solid ${BORDER}`,
        boxShadow:"0 8px 40px rgba(74,122,112,0.12)",
        textAlign:"center",
        animation:"fadeUp 0.6s ease forwards",
        position:"relative", overflow:"hidden",
      }}>
        {/* Top sage accent bar */}
        <div style={{ position:"absolute", top:0, left:0, right:0, height:"3px", background:`linear-gradient(90deg, ${SAGE}, ${SAGE2})` }}/>

        {/* Icon */}
        <div style={{
          width:"64px", height:"64px", borderRadius:"16px",
          background:SAGE_LT, border:`1px solid ${BORDER}`,
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:"28px", margin:"0 auto 20px",
        }}>
          {submitted && msgType === "success" ? "📬" : "🔑"}
        </div>

        {/* Title */}
        <h2 style={{ color:INK, marginBottom:"8px", fontSize:"24px", fontFamily:"'Playfair Display',serif", fontWeight:"700" }}>
          {submitted && msgType === "success" ? "Check your inbox" : "Forgot Password?"}
        </h2>
        <p style={{ color:MUTED, fontSize:"14px", margin:"0 0 28px", lineHeight:"1.6" }}>
          {submitted && msgType === "success"
            ? `We've sent a reset link to ${email}`
            : "Enter your email address and we'll send you a link to reset your password."
          }
        </p>

        {/* Form — hide after successful submit */}
        {!submitted && (
          <form onSubmit={handleSubmit} style={{ textAlign:"left" }}>
            <label style={{
              display:"block", color:SAGE, fontSize:"12px",
              marginBottom:"7px", fontWeight:"600", letterSpacing:"0.5px",
            }}>
              Email Address
            </label>
            <input
              className="fp-input"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                width:"100%", padding:"13px 14px",
                background:CREAM, border:`1.5px solid ${BORDER}`,
                borderRadius:"10px", color:INK, fontSize:"14px",
                fontFamily:"'DM Sans',sans-serif",
                boxSizing:"border-box", transition:"all 0.18s",
                marginBottom:"20px",
              }}
            />
            <button
              className="fp-btn"
              type="submit"
              disabled={loading}
              style={{
                width:"100%", padding:"14px",
                background: loading ? "#e8e0d5" : `linear-gradient(135deg, ${TERRA}, ${TERRA2})`,
                border:"none", borderRadius:"10px",
                color: loading ? SOFT : "#fff",
                fontWeight:"700", fontSize:"15px",
                cursor: loading ? "not-allowed" : "pointer",
                fontFamily:"'DM Sans',sans-serif",
                boxShadow: loading ? "none" : "0 4px 16px rgba(200,97,74,0.28)",
                transition:"all 0.2s",
              }}
            >
              {loading ? "Sending…" : "Send Reset Link →"}
            </button>
          </form>
        )}

        {/* Feedback message */}
        {message && (
          <div style={{
            marginTop:"20px", padding:"12px 16px", borderRadius:"10px",
            fontSize:"14px", fontWeight:"500", fontFamily:"'DM Sans',sans-serif",
            textAlign:"left",
            background: msgType === "success" ? SAGE_LT                     : "rgba(200,97,74,0.07)",
            border:`1px solid ${msgType === "success" ? BORDER               : "rgba(200,97,74,0.25)"}`,
            color:       msgType === "success" ? SAGE2                       : TERRA,
          }}>
            {msgType === "success" ? "✅ " : "⚠ "}{message}
          </div>
        )}

        {/* Back to login */}
        <div style={{ marginTop:"24px", borderTop:`1px solid ${BORDER}`, paddingTop:"20px" }}>
          <Link to="/Login" style={{
            color:SAGE, fontSize:"13px", fontFamily:"'DM Sans',sans-serif",
            fontWeight:"600", textDecoration:"none",
            display:"inline-flex", alignItems:"center", gap:"4px",
          }}
            onMouseEnter={(e) => e.currentTarget.style.color = SAGE2}
            onMouseLeave={(e) => e.currentTarget.style.color = SAGE}
          >
            ← Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;