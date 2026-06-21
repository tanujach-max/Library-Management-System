// frontend/src/pages/EditMemberPage.js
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

const STATUS_COLORS = {
  active:    { bg:"rgba(46,139,87,0.08)",   border:"rgba(46,139,87,0.25)",    text:"#2e8b57" },
  expired:   { bg:"rgba(184,130,58,0.08)",  border:"rgba(184,130,58,0.25)",   text:"#b8823a" },
  suspended: { bg:"rgba(200,97,74,0.08)",   border:"rgba(200,97,74,0.25)",    text:"#c8614a" },
};

function EditMemberPage() {
  const navigate = useNavigate();
  const { id }   = useParams();
  const token    = localStorage.getItem("token");
  const role     = localStorage.getItem("role");

  const [plans,   setPlans]   = useState([]);
  const [form,    setForm]    = useState({ name:"", email:"", phone:"", membership_plan:"", status:"active" });
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const [memberRes, plansRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/members/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get("http://localhost:5000/api/plans", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      const m = memberRes.data;
      setForm({ name:m.name, email:m.email, phone:m.phone, membership_plan:m.membership_plan, status:m.status });
      setPlans(plansRes.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    if (!token || (role !== "admin" && role !== "librarian")) navigate("/Dashboard");
    else fetchData();
  }, [token, role, navigate, fetchData]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put(
        `http://localhost:5000/api/members/update/${id}`,
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      navigate("/Members");
    } catch (err) {
      alert(err.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = {
    width:"100%", padding:"12px 14px", background:CREAM,
    border:`1.5px solid ${BORDER}`, borderRadius:"9px",
    color:INK, fontSize:"14px", fontFamily:"'DM Sans',sans-serif",
    boxSizing:"border-box", transition:"all 0.18s", outline:"none",
  };
  const labelStyle = {
    display:"block", color:SAGE, fontSize:"12px",
    marginBottom:"7px", fontWeight:"600",
    letterSpacing:"0.5px", fontFamily:"'DM Sans',sans-serif",
  };

  if (loading) return (
    <div style={{ minHeight:"100vh", background:CREAM, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'DM Sans',sans-serif" }}>
      <div style={{ display:"flex", alignItems:"center", gap:"10px", color:MUTED }}>
        <span style={{ fontSize:"24px" }}>👤</span>
        <span>Loading member details…</span>
      </div>
    </div>
  );

  const statusC = STATUS_COLORS[form.status] || STATUS_COLORS.active;

  return (
    <div style={{ minHeight:"100vh", background:CREAM, color:INK, padding:"40px 30px", fontFamily:"'DM Sans',sans-serif", boxSizing:"border-box" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        .em-input:focus  { border-color:${SAGE} !important; box-shadow:0 0 0 3px rgba(74,122,112,0.13) !important; }
        .back-btn:hover  { background:${SAGE_LT} !important; border-color:${SAGE} !important; color:${SAGE2} !important; }
        .save-btn:hover:not(:disabled) { opacity:0.9; transform:translateY(-1px); box-shadow:0 8px 24px rgba(200,97,74,0.38) !important; }
        .cancel-btn:hover { background:${SAGE_LT} !important; color:${SAGE2} !important; }
      `}</style>

      {/* Back button */}
      <button
        className="back-btn"
        onClick={() => navigate("/Members")}
        style={{
          padding:"9px 18px", background:CARD_BG, border:`1px solid ${BORDER}`,
          borderRadius:"8px", color:MUTED, cursor:"pointer", fontSize:"14px",
          fontWeight:"500", fontFamily:"'DM Sans',sans-serif",
          marginBottom:"28px", transition:"all 0.18s",
        }}
      >
        ← Back to Members
      </button>

      {/* Page heading */}
      <div style={{ marginBottom:"28px" }}>
        <p style={{ color:SAGE2, fontSize:"11px", letterSpacing:"2px", textTransform:"uppercase", fontWeight:"700", margin:"0 0 6px" }}>
          Member Management
        </p>
        <h1 style={{ color:INK, fontSize:"28px", fontWeight:"900", margin:"0 0 6px", fontFamily:"'Playfair Display',serif" }}>
          Edit Member
        </h1>
        <p style={{ color:MUTED, fontSize:"14px", margin:0 }}>
          Update this member's details, plan, and account status.
        </p>
      </div>

      {/* Status preview pill */}
      <div style={{ marginBottom:"24px" }}>
        <span style={{
          display:"inline-flex", alignItems:"center", gap:"6px",
          padding:"5px 14px", borderRadius:"20px", fontSize:"12px",
          fontWeight:"700", letterSpacing:"0.5px", fontFamily:"'DM Sans',sans-serif",
          background:statusC.bg, border:`1px solid ${statusC.border}`, color:statusC.text,
        }}>
          <span style={{ width:"6px", height:"6px", borderRadius:"50%", background:statusC.text, display:"inline-block" }}/>
          {form.status.charAt(0).toUpperCase() + form.status.slice(1)}
        </span>
      </div>

      {/* Form card */}
      <div style={{
        background:CARD_BG, padding:"32px", borderRadius:"14px",
        maxWidth:"520px", border:`1px solid ${BORDER}`,
        boxShadow:"0 4px 20px rgba(74,122,112,0.08)",
      }}>
        <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:"18px" }}>

          {/* Name */}
          <div>
            <label style={labelStyle}>Full Name</label>
            <input className="em-input" name="name" value={form.name} onChange={handleChange}
              placeholder="e.g. Priya Sharma" style={inputStyle}/>
          </div>

          {/* Email */}
          <div>
            <label style={labelStyle}>Email Address</label>
            <input className="em-input" name="email" type="email" value={form.email} onChange={handleChange}
              placeholder="e.g. priya@example.com" style={inputStyle}/>
          </div>

          {/* Phone */}
          <div>
            <label style={labelStyle}>Phone Number</label>
            <input className="em-input" name="phone" type="tel" value={form.phone} onChange={handleChange}
              placeholder="+91 9876543210" style={inputStyle}/>
          </div>

          {/* Membership plan */}
          <div>
            <label style={labelStyle}>Membership Plan</label>
            <select className="em-input" name="membership_plan" value={form.membership_plan}
              onChange={handleChange}
              style={{
                ...inputStyle, appearance:"none", cursor:"pointer",
                backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(74,122,112,0.6)' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                backgroundRepeat:"no-repeat", backgroundPosition:"right 14px center", paddingRight:"38px",
              }}
            >
              <option value="">Select Plan</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.plan_name} ({p.borrow_limit} books / {p.duration_months} months)
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label style={labelStyle}>Account Status</label>
            <select className="em-input" name="status" value={form.status} onChange={handleChange}
              style={{
                ...inputStyle, appearance:"none", cursor:"pointer",
                backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(74,122,112,0.6)' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                backgroundRepeat:"no-repeat", backgroundPosition:"right 14px center", paddingRight:"38px",
                color: statusC.text,
              }}
            >
              <option value="active">✅ Active</option>
              <option value="expired">⏰ Expired</option>
              <option value="suspended">🚫 Suspended</option>
            </select>
          </div>

          {/* Divider */}
          <div style={{ borderTop:`1px solid ${BORDER}`, margin:"4px 0" }} />

          {/* Actions */}
          <div style={{ display:"flex", gap:"10px" }}>
            <button
              type="button"
              className="cancel-btn"
              onClick={() => navigate("/Members")}
              style={{
                flex:1, padding:"13px", background:CARD_BG,
                border:`1px solid ${BORDER}`, borderRadius:"9px",
                color:MUTED, cursor:"pointer", fontSize:"14px",
                fontWeight:"600", fontFamily:"'DM Sans',sans-serif", transition:"all 0.18s",
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="save-btn"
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
              {saving ? "Saving…" : "✓ Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditMemberPage;