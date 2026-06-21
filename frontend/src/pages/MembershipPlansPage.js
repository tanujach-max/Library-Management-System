// frontend/src/pages/MembershipPlansPage.js
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

/* ── PALETTE ── */
const C = {
  cream:        "#f5f0e8",
  creamDark:    "#ede7d9",
  creamDeep:    "#e0d8c8",
  sage:         "#5f7a6e",
  sageMid:      "#7a9e8e",
  sageLight:    "#a8c5b5",
  sagePale:     "#d4e6dc",
  coral:        "#d96b5a",
  coralLight:   "#e8957f",
  coralPale:    "#f2d5ce",
  brown:        "#4a3728",
  brownMid:     "#7a5c48",
  sand:         "#c9b99a",
  text:         "#2d2520",
  textMid:      "#5c4a3c",
  textMuted:    "#9a8878",
  white:        "#ffffff",
  warning:      "#b8860b",
  warningPale:  "#f5e8c8",
  warningBorder:"#e8c870",
  info:         "#4a7a9b",
  infoPale:     "#daeaf5",
  infoBorder:   "#a0c4dc",
};

const PLANS = [
  {
    type: "basic", label: "Basic", fee: 199,
    borrow_limit: 2, duration_months: 1,
    accent: C.info, pale: C.infoPale, border: C.infoBorder,
    icon: "📗",
    perks: ["Borrow up to 2 books", "1 month validity", "Standard support"],
  },
  {
    type: "medium", label: "Medium", fee: 499,
    borrow_limit: 5, duration_months: 3,
    accent: C.sage, pale: C.sagePale, border: C.sageLight,
    icon: "📘",
    perks: ["Borrow up to 5 books", "3 months validity", "Priority support"],
    popular: true,
  },
  {
    type: "premium", label: "Premium", fee: 999,
    borrow_limit: 10, duration_months: 6,
    accent: C.coral, pale: C.coralPale, border: C.coralLight,
    icon: "📙",
    perks: ["Borrow up to 10 books", "6 months validity", "VIP support", "Early access to new arrivals"],
  },
];

const getPlan      = (type) => PLANS.find((p) => p.type === type) || {};
const getPlanAccent = (type) => getPlan(type).accent || C.textMuted;

/* ── Info block ── */
function InfoBlock({ label, value, color, cap }) {
  return (
    <div>
      <p style={{ color: C.textMuted, fontSize: "10.5px", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase", margin: "0 0 3px" }}>{label}</p>
      <p style={{ color: color || C.brown, fontWeight: "600", margin: 0, fontSize: "14px", textTransform: cap ? "capitalize" : "none" }}>{value}</p>
    </div>
  );
}

/* ── Shared input style ── */
const inputStyle = (focused) => ({
  width: "100%", padding: "10px 14px",
  background: C.creamDark,
  border: `1px solid ${focused ? C.sageLight : C.creamDeep}`,
  borderRadius: "9px", color: C.text, fontSize: "14px",
  boxSizing: "border-box", outline: "none",
  fontFamily: "'DM Sans',sans-serif",
  boxShadow: focused ? "0 0 0 3px rgba(95,122,110,0.08)" : "none",
  transition: "all 0.15s",
});

function MembershipPlansPage() {
  const navigate = useNavigate();
  const token    = localStorage.getItem("token");
  const role     = localStorage.getItem("role");

  const [myMembership, setMyMembership]     = useState(null);
  const [allMemberships, setAllMemberships] = useState([]);
  const [users, setUsers]                   = useState([]);

  const [showModal, setShowModal]     = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [cardNum, setCardNum]         = useState("");
  const [expiry, setExpiry]           = useState("");
  const [cvv, setCvv]                 = useState("");
  const [processing, setProcessing]   = useState(false);
  const [focusedField, setFocusedField] = useState("");

  const [assignUserId, setAssignUserId]   = useState("");
  const [assignPlanType, setAssignPlanType] = useState("basic");

  const [showRenewModal, setShowRenewModal] = useState(false);
  const [renewUserId, setRenewUserId]       = useState("");
  const [renewPlanType, setRenewPlanType]   = useState("basic");

  const fetchMyMembership = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/plans/my-membership", { headers: { Authorization: `Bearer ${token}` } });
      setMyMembership(res.data);
    } catch { setMyMembership(null); }
  }, [token]);

  const fetchAllMemberships = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/plans/all-memberships", { headers: { Authorization: `Bearer ${token}` } });
      setAllMemberships(res.data);
    } catch (err) { console.error(err); }
  }, [token]);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/users", { headers: { Authorization: `Bearer ${token}` } });
      setUsers(res.data.filter((u) => u.role === "user"));
    } catch (err) { console.error(err); }
  }, [token]);

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    if (role === "user") fetchMyMembership();
    if (role === "admin" || role === "librarian") { fetchAllMemberships(); fetchUsers(); }
  }, [token, role, navigate, fetchMyMembership, fetchAllMemberships, fetchUsers]);

  const handleBuyPlan = (plan) => { setSelectedPlan(plan); setCardNum(""); setExpiry(""); setCvv(""); setShowModal(true); };

  const handleMockPay = async () => {
    if (cardNum.replace(/\s/g, "").length < 16) { alert("Enter a valid 16-digit card number"); return; }
    if (expiry.length < 5) { alert("Enter expiry in MM/YY format"); return; }
    if (cvv.length < 3) { alert("Enter a valid CVV"); return; }
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 2000));
    try {
      const res = await axios.post("http://localhost:5000/api/plans/activate",
        { plan_type: selectedPlan.type, razorpay_payment_id: `mock_pay_${Date.now()}`, razorpay_order_id: `mock_order_${Date.now()}` },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProcessing(false); setShowModal(false);
      alert(`Payment Successful!\n${res.data.message}\nExpiry: ${new Date(res.data.expiry_date).toLocaleDateString()}`);
      fetchMyMembership();
    } catch (err) { setProcessing(false); alert(err.response?.data?.message || "Activation failed"); }
  };

  const handleAdminAssign = async () => {
    if (!assignUserId) { alert("Select a user"); return; }
    try {
      const res = await axios.post("http://localhost:5000/api/plans/admin-assign",
        { user_id: assignUserId, plan_type: assignPlanType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(res.data.message); fetchAllMemberships();
    } catch (err) { alert(err.response?.data?.message || "Assign failed"); }
  };

  const openRenewModal = (userId, planType) => { setRenewUserId(userId); setRenewPlanType(planType || "basic"); setShowRenewModal(true); };

  const handleRenew = async () => {
    if (!renewUserId) { alert("Select a user"); return; }
    try {
      const res = await axios.post("http://localhost:5000/api/plans/renew",
        { user_id: renewUserId, plan_type: renewPlanType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(`✅ ${res.data.message}\nNew Expiry: ${new Date(res.data.expiry_date).toLocaleDateString()}`);
      setShowRenewModal(false); fetchAllMemberships();
    } catch (err) { alert(err.response?.data?.message || "Renewal failed"); }
  };

  /* ══ MODAL OVERLAY WRAPPER ══ */
  const ModalWrap = ({ children, onClose }) => (
    <div style={{ position:"fixed", inset:0, background:"rgba(74,55,40,0.35)", backdropFilter:"blur(4px)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, padding:"20px" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ background:C.cream, border:`1px solid ${C.creamDeep}`, borderRadius:"20px", width:"100%", maxWidth:"440px", overflow:"hidden", boxShadow:"0 20px 60px rgba(74,55,40,0.2)", position:"relative" }}>
        <div style={{ position:"absolute", top:0, left:"20%", right:"20%", height:"2px", background:`linear-gradient(90deg,transparent,${C.sage},transparent)` }} />
        {children}
      </div>
    </div>
  );

  /* ══ PAYMENT MODAL ══ */
  const PaymentModal = () => (
    <ModalWrap onClose={() => setShowModal(false)}>
      {/* Header */}
      <div style={{ padding:"22px 24px 18px", borderBottom:`1px solid ${C.creamDeep}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
          <div style={{ width:"36px", height:"36px", background:C.sage, borderRadius:"9px", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:"700", fontSize:"14px" }}>₹</div>
          <div>
            <p style={{ color:C.brown, fontWeight:"700", fontSize:"14px", margin:0, fontFamily:"'Playfair Display',serif" }}>Secure Payment</p>
            <p style={{ color:C.textMuted, fontSize:"11px", margin:0 }}>Library Management System</p>
          </div>
        </div>
        <button onClick={() => setShowModal(false)} style={{ background:"transparent", border:"none", color:C.textMuted, cursor:"pointer", fontSize:"18px", padding:"4px 8px", borderRadius:"6px" }}>✕</button>
      </div>

      {/* Amount box */}
      <div style={{ padding:"16px 24px", background:selectedPlan?.pale, borderBottom:`1px solid ${selectedPlan?.border}` }}>
        <p style={{ color:C.textMuted, fontSize:"12px", margin:"0 0 4px" }}>{selectedPlan?.label} Membership Plan</p>
        <p style={{ fontFamily:"'Playfair Display',serif", color:C.brown, fontSize:"26px", fontWeight:"700", margin:"0 0 3px" }}>₹{selectedPlan?.fee}</p>
        <p style={{ color:C.textMuted, fontSize:"12px", margin:0 }}>{selectedPlan?.duration_months} month{selectedPlan?.duration_months > 1 ? "s" : ""} · {selectedPlan?.borrow_limit} books</p>
      </div>

      {/* Form */}
      <div style={{ padding:"22px 24px" }}>
        <div style={{ marginBottom:"14px" }}>
          <label style={{ display:"block", color:C.textMuted, fontSize:"10.5px", fontWeight:"700", letterSpacing:"1px", textTransform:"uppercase", marginBottom:"6px" }}>Card Number</label>
          <input
            style={inputStyle(focusedField === "card")}
            placeholder="1234 5678 9012 3456"
            value={cardNum} maxLength={19}
            onFocus={() => setFocusedField("card")}
            onBlur={() => setFocusedField("")}
            onChange={(e) => { const v = e.target.value.replace(/\D/g,"").slice(0,16); setCardNum(v.replace(/(.{4})/g,"$1 ").trim()); }}
          />
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px", marginBottom:"20px" }}>
          <div>
            <label style={{ display:"block", color:C.textMuted, fontSize:"10.5px", fontWeight:"700", letterSpacing:"1px", textTransform:"uppercase", marginBottom:"6px" }}>Expiry (MM/YY)</label>
            <input
              style={inputStyle(focusedField === "expiry")}
              placeholder="MM/YY" value={expiry} maxLength={5}
              onFocus={() => setFocusedField("expiry")}
              onBlur={() => setFocusedField("")}
              onChange={(e) => { let v = e.target.value.replace(/\D/g,"").slice(0,4); if (v.length > 2) v = v.slice(0,2)+"/"+v.slice(2); setExpiry(v); }}
            />
          </div>
          <div>
            <label style={{ display:"block", color:C.textMuted, fontSize:"10.5px", fontWeight:"700", letterSpacing:"1px", textTransform:"uppercase", marginBottom:"6px" }}>CVV</label>
            <input
              style={inputStyle(focusedField === "cvv")}
              placeholder="•••" value={cvv} maxLength={3} type="password"
              onFocus={() => setFocusedField("cvv")}
              onBlur={() => setFocusedField("")}
              onChange={(e) => setCvv(e.target.value.replace(/\D/g,"").slice(0,3))}
            />
          </div>
        </div>
        <button
          onClick={handleMockPay} disabled={processing}
          style={{ width:"100%", padding:"13px", background: processing ? C.sand : C.sage, border:"none", borderRadius:"10px", color:"#fff", fontWeight:"600", fontSize:"15px", cursor: processing ? "not-allowed" : "pointer", fontFamily:"'DM Sans',sans-serif", transition:"all 0.18s", boxShadow: processing ? "none" : "0 3px 14px rgba(95,122,110,0.28)" }}
          onMouseEnter={(e) => { if (!processing) e.currentTarget.style.background = C.brown; }}
          onMouseLeave={(e) => { if (!processing) e.currentTarget.style.background = C.sage; }}
        >
          {processing ? "Processing payment…" : `Pay ₹${selectedPlan?.fee}`}
        </button>
        <p style={{ textAlign:"center", color:C.textMuted, fontSize:"11px", marginTop:"12px" }}>🔒 Secured · Test Mode</p>
      </div>
    </ModalWrap>
  );

  /* ══ RENEW MODAL ══ */
  const RenewModal = () => {
    const preview = getPlan(renewPlanType);
    return (
      <ModalWrap onClose={() => setShowRenewModal(false)}>
        <div style={{ padding:"22px 24px 18px", borderBottom:`1px solid ${C.creamDeep}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div>
            <p style={{ color:C.textMuted, fontSize:"10.5px", fontWeight:"700", letterSpacing:"1px", textTransform:"uppercase", margin:"0 0 4px" }}>Membership</p>
            <p style={{ fontFamily:"'Playfair Display',serif", color:C.brown, fontSize:"18px", fontWeight:"700", margin:0 }}>Renew / Upgrade Plan</p>
          </div>
          <button onClick={() => setShowRenewModal(false)} style={{ background:"transparent", border:"none", color:C.textMuted, cursor:"pointer", fontSize:"18px", padding:"4px 8px" }}>✕</button>
        </div>
        <div style={{ padding:"22px 24px", display:"flex", flexDirection:"column", gap:"16px" }}>
          <div>
            <label style={{ display:"block", color:C.textMuted, fontSize:"10.5px", fontWeight:"700", letterSpacing:"1px", textTransform:"uppercase", marginBottom:"6px" }}>Select User</label>
            <select value={renewUserId} onChange={(e) => setRenewUserId(e.target.value)} style={{ ...inputStyle(false), cursor:"pointer", appearance:"none" }}>
              <option value="">— Select User —</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.email}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display:"block", color:C.textMuted, fontSize:"10.5px", fontWeight:"700", letterSpacing:"1px", textTransform:"uppercase", marginBottom:"6px" }}>Select Plan</label>
            <select value={renewPlanType} onChange={(e) => setRenewPlanType(e.target.value)} style={{ ...inputStyle(false), cursor:"pointer", appearance:"none" }}>
              {PLANS.map((p) => <option key={p.type} value={p.type}>{p.label} — ₹{p.fee} / {p.duration_months} month{p.duration_months > 1 ? "s" : ""}</option>)}
            </select>
          </div>
          {preview.label && (
            <div style={{ background: preview.pale, border:`1px solid ${preview.border}`, borderRadius:"10px", padding:"14px 16px" }}>
              <p style={{ color: preview.accent, fontWeight:"700", margin:"0 0 4px", fontSize:"13px" }}>{preview.icon} {preview.label} Plan</p>
              <p style={{ color:C.textMid, fontSize:"12px", margin:"0 0 6px" }}>₹{preview.fee} · {preview.borrow_limit} books · {preview.duration_months} month{preview.duration_months > 1 ? "s" : ""}</p>
              <p style={{ color:C.textMuted, fontSize:"11px", margin:0 }}>ℹ️ If membership is still active, expiry will be extended from the current end date.</p>
            </div>
          )}
          <button onClick={handleRenew}
            style={{ width:"100%", padding:"13px", background:C.sage, border:"none", borderRadius:"10px", color:"#fff", fontWeight:"600", fontSize:"14px", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", boxShadow:"0 3px 14px rgba(95,122,110,0.25)", transition:"all 0.18s" }}
            onMouseEnter={(e) => e.currentTarget.style.background = C.brown}
            onMouseLeave={(e) => e.currentTarget.style.background = C.sage}
          >Confirm Renewal</button>
        </div>
      </ModalWrap>
    );
  };

  /* ════════════════════════════════
     USER VIEW
  ════════════════════════════════ */
  if (role === "user") return (
    <div style={{ fontFamily:"'DM Sans','Segoe UI',sans-serif", color:C.text }}>
      {showModal && <PaymentModal />}

      {/* Page header */}
      <div style={{ marginBottom:"28px" }}>
        <p style={{ color:C.textMuted, fontSize:"11px", fontWeight:"700", letterSpacing:"2px", textTransform:"uppercase", margin:"0 0 6px" }}>My Account</p>
        <h1 style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:"28px", fontWeight:"800", color:C.brown, margin:0 }}>Membership Plans</h1>
        <p style={{ color:C.textMuted, fontSize:"13.5px", margin:"5px 0 0" }}>Choose a plan to unlock borrowing privileges</p>
      </div>

      {/* Current membership card */}
      {myMembership ? (
        <div style={{ background:C.cream, border:`1px solid ${C.creamDeep}`, borderLeft:`4px solid ${myMembership.status === "active" ? C.sage : C.coral}`, borderRadius:"14px", padding:"22px 26px", marginBottom:"32px", maxWidth:"520px", boxShadow:"0 2px 10px rgba(74,55,40,0.07)" }}>
          <p style={{ color:C.textMuted, fontSize:"10.5px", fontWeight:"700", letterSpacing:"1.5px", textTransform:"uppercase", margin:"0 0 14px" }}>Your Current Membership</p>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px" }}>
            <InfoBlock label="Plan"         value={myMembership.plan_type} cap />
            <InfoBlock label="Status"       value={myMembership.status}    color={myMembership.status === "active" ? C.sage : C.coral} cap />
            <InfoBlock label="Borrow Limit" value={`${myMembership.borrow_limit} books`} />
            <InfoBlock label="Expires"      value={new Date(myMembership.expiry_date).toLocaleDateString()} />
          </div>
        </div>
      ) : (
        <div style={{ background:C.sagePale, border:`1px solid ${C.sageLight}`, borderRadius:"12px", padding:"18px 22px", marginBottom:"32px", maxWidth:"520px" }}>
          <p style={{ color:C.sage, fontWeight:"500", margin:0, fontSize:"14px" }}>📋 You don't have an active membership. Choose a plan below to get started.</p>
        </div>
      )}

      <p style={{ color:C.textMuted, fontSize:"11px", fontWeight:"700", letterSpacing:"2px", textTransform:"uppercase", margin:"0 0 20px" }}>
        {myMembership?.status === "active" ? "Upgrade / Renew Your Plan" : "Choose a Plan"}
      </p>

      {/* Plan cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:"20px" }}>
        {PLANS.map((plan) => (
          <div key={plan.type} style={{ background:C.white, border:`1px solid ${plan.border}`, borderTop:`4px solid ${plan.accent}`, borderRadius:"16px", padding:"28px 24px", position:"relative", boxShadow:"0 2px 12px rgba(74,55,40,0.07)", transition:"all 0.22s" }}
            onMouseEnter={(e) => { e.currentTarget.style.transform="translateY(-4px)"; e.currentTarget.style.boxShadow=`0 10px 32px rgba(74,55,40,0.14)`; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="0 2px 12px rgba(74,55,40,0.07)"; }}
          >
            {plan.popular && (
              <div style={{ position:"absolute", top:"-12px", left:"50%", transform:"translateX(-50%)", background:C.sage, color:"#fff", padding:"4px 14px", borderRadius:"20px", fontSize:"10.5px", fontWeight:"700", whiteSpace:"nowrap", letterSpacing:"0.5px" }}>
                Most Popular
              </div>
            )}
            <div style={{ fontSize:"34px", marginBottom:"10px" }}>{plan.icon}</div>
            <p style={{ color:plan.accent, fontWeight:"700", fontSize:"13px", letterSpacing:"1px", textTransform:"uppercase", margin:"0 0 4px" }}>{plan.label}</p>
            <p style={{ fontFamily:"'Playfair Display',serif", color:C.brown, fontSize:"30px", fontWeight:"700", margin:"0 0 3px" }}>₹{plan.fee}</p>
            <p style={{ color:C.textMuted, fontSize:"12px", margin:"0 0 20px" }}>per {plan.duration_months} month{plan.duration_months > 1 ? "s" : ""}</p>
            <ul style={{ listStyle:"none", padding:0, margin:"0 0 22px", textAlign:"left" }}>
              {plan.perks.map((p, i) => (
                <li key={i} style={{ color:C.textMid, marginBottom:"8px", fontSize:"13.5px", display:"flex", alignItems:"center", gap:"8px" }}>
                  <span style={{ color:plan.accent, fontWeight:"700", fontSize:"12px" }}>✓</span> {p}
                </li>
              ))}
            </ul>
            <button onClick={() => handleBuyPlan(plan)}
              style={{ width:"100%", padding:"11px", background:plan.pale, border:`1px solid ${plan.border}`, borderRadius:"10px", color:plan.accent, fontWeight:"700", fontSize:"13.5px", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", transition:"all 0.18s" }}
              onMouseEnter={(e) => { e.currentTarget.style.background = plan.accent; e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = plan.accent; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = plan.pale; e.currentTarget.style.color = plan.accent; e.currentTarget.style.borderColor = plan.border; }}
            >
              {myMembership?.plan_type === plan.type && myMembership?.status === "active" ? "↻ Renew Plan" : `Buy ${plan.label} — ₹${plan.fee}`}
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  /* ════════════════════════════════
     ADMIN / LIBRARIAN VIEW
  ════════════════════════════════ */
  return (
    <div style={{ fontFamily:"'DM Sans','Segoe UI',sans-serif", color:C.text }}>
      {showRenewModal && <RenewModal />}

      {/* Page header */}
      <div style={{ marginBottom:"28px" }}>
        <p style={{ color:C.textMuted, fontSize:"11px", fontWeight:"700", letterSpacing:"2px", textTransform:"uppercase", margin:"0 0 6px" }}>Operations</p>
        <h1 style={{ fontFamily:"'Playfair Display',Georgia,serif", fontSize:"28px", fontWeight:"800", color:C.brown, margin:0 }}>Membership Management</h1>
        <p style={{ color:C.textMuted, fontSize:"13.5px", margin:"5px 0 0" }}>Manage plan tiers, assign memberships, and renew existing ones</p>
      </div>

      {/* Plan tier cards */}
      <p style={{ color:C.textMuted, fontSize:"10.5px", fontWeight:"700", letterSpacing:"2px", textTransform:"uppercase", margin:"0 0 16px" }}>Plan Tiers</p>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:"16px", marginBottom:"36px" }}>
        {PLANS.map((plan) => (
          <div key={plan.type} style={{ background:C.cream, border:`1px solid ${plan.border}`, borderTop:`3px solid ${plan.accent}`, borderRadius:"14px", padding:"22px 20px", textAlign:"center", boxShadow:"0 1px 6px rgba(74,55,40,0.05)" }}>
            <div style={{ fontSize:"28px", marginBottom:"8px" }}>{plan.icon}</div>
            <p style={{ color:plan.accent, fontWeight:"700", fontSize:"12px", letterSpacing:"1px", textTransform:"uppercase", margin:"0 0 4px" }}>{plan.label}</p>
            <p style={{ fontFamily:"'Playfair Display',serif", color:C.brown, fontSize:"22px", fontWeight:"700", margin:"0 0 2px" }}>₹{plan.fee}</p>
            <p style={{ color:C.textMuted, fontSize:"11.5px", margin:0 }}>{plan.duration_months}mo · {plan.borrow_limit} books</p>
          </div>
        ))}
      </div>

      {/* Admin assign */}
      {role === "admin" && (
        <div style={{ background:C.cream, border:`1px solid ${C.creamDeep}`, borderRadius:"16px", padding:"24px 26px", marginBottom:"32px", boxShadow:"0 1px 6px rgba(74,55,40,0.05)" }}>
          <p style={{ color:C.textMuted, fontSize:"10.5px", fontWeight:"700", letterSpacing:"2px", textTransform:"uppercase", margin:"0 0 6px" }}>Admin</p>
          <h2 style={{ fontFamily:"'Playfair Display',serif", color:C.brown, fontSize:"18px", fontWeight:"700", margin:"0 0 20px" }}>Assign Membership to User</h2>
          <div style={{ display:"flex", gap:"14px", flexWrap:"wrap", alignItems:"flex-end" }}>
            <div style={{ flex:1, minWidth:"200px" }}>
              <label style={{ display:"block", color:C.textMuted, fontSize:"10.5px", fontWeight:"700", letterSpacing:"1px", textTransform:"uppercase", marginBottom:"6px" }}>Select User</label>
              <select value={assignUserId} onChange={(e) => setAssignUserId(e.target.value)}
                style={{ width:"100%", padding:"10px 14px", background:C.creamDark, border:`1px solid ${C.creamDeep}`, borderRadius:"9px", color:C.text, fontSize:"13.5px", outline:"none", fontFamily:"'DM Sans',sans-serif", appearance:"none", cursor:"pointer" }}
              >
                <option value="">— Select User —</option>
                {users.map((u) => <option key={u.id} value={u.id}>{u.email}</option>)}
              </select>
            </div>
            <div style={{ flex:1, minWidth:"200px" }}>
              <label style={{ display:"block", color:C.textMuted, fontSize:"10.5px", fontWeight:"700", letterSpacing:"1px", textTransform:"uppercase", marginBottom:"6px" }}>Select Plan</label>
              <select value={assignPlanType} onChange={(e) => setAssignPlanType(e.target.value)}
                style={{ width:"100%", padding:"10px 14px", background:C.creamDark, border:`1px solid ${C.creamDeep}`, borderRadius:"9px", color:C.text, fontSize:"13.5px", outline:"none", fontFamily:"'DM Sans',sans-serif", appearance:"none", cursor:"pointer" }}
              >
                {PLANS.map((p) => <option key={p.type} value={p.type}>{p.label} — ₹{p.fee}</option>)}
              </select>
            </div>
            <button onClick={handleAdminAssign}
              style={{ padding:"10px 26px", background:C.sage, border:"none", borderRadius:"9px", color:"#fff", fontWeight:"600", fontSize:"14px", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", whiteSpace:"nowrap", boxShadow:"0 2px 10px rgba(95,122,110,0.25)", transition:"all 0.18s" }}
              onMouseEnter={(e) => { e.currentTarget.style.background=C.brown; e.currentTarget.style.transform="translateY(-1px)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background=C.sage; e.currentTarget.style.transform="translateY(0)"; }}
            >Assign Plan</button>
          </div>
        </div>
      )}

      {/* All memberships table */}
      <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"16px" }}>
        <p style={{ color:C.textMuted, fontSize:"10.5px", fontWeight:"700", letterSpacing:"2px", textTransform:"uppercase", margin:0 }}>All Memberships</p>
        <span style={{ background:C.creamDark, color:C.textMuted, border:`1px solid ${C.creamDeep}`, fontSize:"11px", fontWeight:"700", padding:"2px 9px", borderRadius:"20px" }}>{allMemberships.length}</span>
      </div>

      {allMemberships.length === 0 ? (
        <div style={{ background:C.cream, border:`1px solid ${C.creamDeep}`, borderRadius:"14px", padding:"48px", textAlign:"center" }}>
          <p style={{ color:C.textMuted, margin:0 }}>No memberships found.</p>
        </div>
      ) : (
        <div style={{ background:C.cream, border:`1px solid ${C.creamDeep}`, borderRadius:"14px", overflow:"hidden", boxShadow:"0 1px 6px rgba(74,55,40,0.06)" }}>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"13px" }}>
              <thead>
                <tr style={{ background:C.creamDark, borderBottom:`1px solid ${C.creamDeep}` }}>
                  {["User","Plan","Fee Paid","Borrow Limit","Start","Expiry","Status","Action"].map((h) => (
                    <th key={h} style={{ padding:"12px 14px", textAlign:"left", color:C.textMuted, fontWeight:"700", fontSize:"10.5px", letterSpacing:"1.2px", textTransform:"uppercase", whiteSpace:"nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allMemberships.map((m) => (
                  <tr key={m.id} style={{ borderBottom:`1px solid ${C.creamDark}`, background:C.white, transition:"background 0.12s" }}
                    onMouseEnter={(e) => e.currentTarget.style.background = C.creamDark}
                    onMouseLeave={(e) => e.currentTarget.style.background = C.white}
                  >
                    <td style={{ padding:"12px 14px", color:C.textMid }}>{m.email}</td>
                    <td style={{ padding:"12px 14px" }}>
                      <span style={{ color:getPlanAccent(m.plan_type), fontWeight:"700", textTransform:"capitalize" }}>{m.plan_type}</span>
                    </td>
                    <td style={{ padding:"12px 14px", color:C.textMid }}>₹{m.fee_paid}</td>
                    <td style={{ padding:"12px 14px", color:C.textMid }}>{m.borrow_limit}</td>
                    <td style={{ padding:"12px 14px", color:C.textMuted }}>{new Date(m.start_date).toLocaleDateString()}</td>
                    <td style={{ padding:"12px 14px", color:C.textMuted }}>{new Date(m.expiry_date).toLocaleDateString()}</td>
                    <td style={{ padding:"12px 14px" }}>
                      {m.status === "active"
                        ? <span style={{ background:C.sagePale, color:C.sage, padding:"3px 10px", borderRadius:"20px", fontSize:"11px", fontWeight:"600", border:`1px solid ${C.sageLight}` }}>Active</span>
                        : <span style={{ background:C.coralPale, color:C.coral, padding:"3px 10px", borderRadius:"20px", fontSize:"11px", fontWeight:"600", border:`1px solid ${C.coralLight}` }}>Expired</span>
                      }
                    </td>
                    <td style={{ padding:"12px 14px" }}>
                      <button onClick={() => openRenewModal(m.user_id, m.plan_type)}
                        style={{ padding:"6px 14px", background:C.sagePale, border:`1px solid ${C.sageLight}`, borderRadius:"7px", color:C.sage, fontWeight:"600", fontSize:"12px", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", transition:"all 0.15s", whiteSpace:"nowrap" }}
                        onMouseEnter={(e) => { e.currentTarget.style.background=C.sage; e.currentTarget.style.color="#fff"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background=C.sagePale; e.currentTarget.style.color=C.sage; }}
                      >↻ Renew</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default MembershipPlansPage;