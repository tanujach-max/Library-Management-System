// frontend/src/pages/ResetPassword.js
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

function ResetPassword() {
  const { token } = useParams();
  const navigate  = useNavigate();

  const [password, setPassword]   = useState("");
  const [message, setMessage]     = useState({ text: "", type: "" });
  const [loading, setLoading]     = useState(false);
  const [showPwd, setShowPwd]     = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setMessage({ text: "Password must be at least 6 characters.", type: "error" });
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post(
        `http://localhost:5000/api/auth/reset-password/${token}`,
        { newPassword: password }
      );
      setMessage({ text: res.data.message, type: "success" });
      setTimeout(() => navigate("/Login"), 2000);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Reset failed.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={container}>
      {/* Background glow orbs */}
      <div style={{ position: "absolute", top: "-10%", right: "-5%", width: "500px", height: "500px", borderRadius: "50%", background: "radial-gradient(circle, rgba(192,57,43,0.07) 0%, transparent 65%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "-5%", left: "-5%", width: "400px", height: "400px", borderRadius: "50%", background: "radial-gradient(circle, rgba(192,57,43,0.04) 0%, transparent 65%)", pointerEvents: "none" }} />

      <div style={card}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginBottom: "28px" }}>
          <div style={{
            width: "38px", height: "38px", borderRadius: "9px",
            background: "linear-gradient(140deg, #c0392b, #922b21)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 3px 14px rgba(192,57,43,0.3)",
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
            </svg>
          </div>
          <span style={{ fontFamily: "'Syne', Georgia, sans-serif", fontWeight: "800", fontSize: "17px", letterSpacing: "4px", color: "#1e293b" }}>LIBRARIO</span>
        </div>

        {/* Heading */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: "7px",
          padding: "5px 13px", borderRadius: "20px",
          background: "#fff5f5", border: "1px solid #fca5a5",
          marginBottom: "18px",
        }}>
          <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#c0392b", boxShadow: "0 0 6px rgba(192,57,43,0.7)" }} />
          <span style={{ color: "#c0392b", fontSize: "10px", fontWeight: "700", letterSpacing: "2px" }}>RESET PASSWORD</span>
        </div>

        <h2 style={titleStyle}>Set a new password</h2>
        <p style={{ color: "#94a3b8", fontSize: "13px", margin: "0 0 26px", lineHeight: "1.6" }}>
          Choose a strong password for your Librario account.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "20px", textAlign: "left" }}>
            <label style={labelStyle}>New Password</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPwd ? "text" : "password"}
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={inputStyle}
                onFocus={(e) => e.target.style.borderColor = "#fca5a5"}
                onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
              />
              <button
                type="button"
                onClick={() => setShowPwd((p) => !p)}
                style={{
                  position: "absolute", right: "12px", top: "50%",
                  transform: "translateY(-50%)",
                  background: "transparent", border: "none",
                  cursor: "pointer", color: "#94a3b8", fontSize: "14px",
                  transition: "color 0.15s",
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = "#475569"}
                onMouseLeave={(e) => e.currentTarget.style.color = "#94a3b8"}
              >
                {showPwd ? "🙈" : "👁"}
              </button>
            </div>
          </div>

          {/* Feedback */}
          {message.text && (
            <div style={{
              padding: "10px 14px", borderRadius: "8px", marginBottom: "16px",
              fontSize: "13px", fontWeight: "600", textAlign: "left",
              background: message.type === "success" ? "#d1fae5" : "#fee2e2",
              color:      message.type === "success" ? "#065f46" : "#dc2626",
              border:     `1px solid ${message.type === "success" ? "#6ee7b7" : "#fca5a5"}`,
            }}>
              {message.type === "success" ? "✅ " : "⚠ "}{message.text}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%", padding: "12px",
              background: loading ? "#f1f5f9" : "linear-gradient(135deg, #c0392b, #922b21)",
              border: "none", borderRadius: "8px",
              color: loading ? "#94a3b8" : "#fff",
              fontWeight: "700", fontSize: "14px",
              cursor: loading ? "not-allowed" : "pointer",
              fontFamily: "'Outfit', sans-serif", letterSpacing: "0.5px",
              boxShadow: loading ? "none" : "0 3px 14px rgba(192,57,43,0.3)",
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => { if (!loading) e.currentTarget.style.boxShadow = "0 6px 22px rgba(192,57,43,0.45)"; }}
            onMouseLeave={(e) => { if (!loading) e.currentTarget.style.boxShadow = "0 3px 14px rgba(192,57,43,0.3)"; }}
          >
            {loading ? "Resetting…" : "Reset Password →"}
          </button>
        </form>

        {/* Back to login */}
        <p style={{ marginTop: "20px", fontSize: "13px", color: "#94a3b8" }}>
          Remember your password?{" "}
          <span
            onClick={() => navigate("/Login")}
            style={{ color: "#c0392b", fontWeight: "600", cursor: "pointer", transition: "opacity 0.15s" }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = "0.75"}
            onMouseLeave={(e) => e.currentTarget.style.opacity = "1"}
          >
            Sign in →
          </span>
        </p>
      </div>
    </div>
  );
}

/* ── STYLES ── */
const container = {
  minHeight: "100vh",
  background: "#fdf8f8",
  display: "flex", justifyContent: "center", alignItems: "center",
  fontFamily: "'Outfit', 'Segoe UI', sans-serif",
  position: "relative", overflow: "hidden",
  padding: "20px",
};

const card = {
  background: "#ffffff",
  border: "1px solid #fde8e8",
  padding: "40px 36px",
  borderRadius: "20px",
  width: "100%", maxWidth: "400px",
  boxShadow: "0 8px 40px rgba(192,57,43,0.08), 0 1px 6px rgba(0,0,0,0.05)",
  textAlign: "center",
  position: "relative", zIndex: 1,
};

const titleStyle = {
  fontFamily: "'Syne', Georgia, sans-serif",
  fontSize: "22px", fontWeight: "800",
  color: "#1e293b", margin: "0 0 8px",
  letterSpacing: "-0.3px",
};

const labelStyle = {
  display: "block", color: "#64748b",
  fontSize: "11px", fontWeight: "700",
  marginBottom: "6px", letterSpacing: "1px", textTransform: "uppercase",
};

const inputStyle = {
  width: "100%", padding: "11px 40px 11px 14px",
  background: "#fafafa", border: "1px solid #e2e8f0",
  borderRadius: "8px", color: "#1e293b", fontSize: "14px",
  outline: "none", boxSizing: "border-box",
  transition: "border-color 0.2s", fontFamily: "inherit",
};

export default ResetPassword;