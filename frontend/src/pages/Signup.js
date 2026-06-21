// frontend/src/pages/Signup.js
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";

const TERRA  = "#c8614a";
const TERRA2 = "#a04030";
const SAGE   = "#4a7a70";
const SAGE2  = "#3a6a60";
const AMBER  = "#b8823a";
const CREAM  = "#faf7f2";

function Signup() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name:"", email:"", password:"", role:"user", secretKey:"" });
  const [otp, setOtp]           = useState("");
  const [otpSent, setOtpSent]   = useState(false);
  const [message, setMessage]   = useState({ text:"", type:"" });
  const [loading, setLoading]   = useState(false);
  const [showPwd, setShowPwd]   = useState(false);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSendOtp = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      setMessage({ text:"Please fill in all required fields.", type:"error" }); return;
    }
    setLoading(true); setMessage({ text:"", type:"" });
    try {
      const res = await axios.post("http://localhost:5000/api/auth/signup", {
        email: formData.email, password: formData.password, role: formData.role, secretKey: formData.secretKey,
      });
      setMessage({ text: res.data.message, type:"success" }); setOtpSent(true);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Signup failed.", type:"error" });
    } finally { setLoading(false); }
  };

  const handleVerifyOtp = async () => {
    if (!otp) { setMessage({ text:"Please enter the OTP.", type:"error" }); return; }
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/auth/verify-otp", { email: formData.email, otp });
      setMessage({ text: res.data.message, type:"success" });
      setTimeout(() => navigate("/Login"), 1500);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || "Verification failed.", type:"error" });
    } finally { setLoading(false); }
  };

  const inputStyle = {
    width:"100%", padding:"12px 16px", background:"rgba(255,255,255,0.7)",
    border:"1.5px solid rgba(74,122,112,0.22)", borderRadius:"9px",
    color:"#2d2d2a", fontSize:"14px", outline:"none",
    fontFamily:"'DM Sans',sans-serif", transition:"all 0.2s", boxSizing:"border-box",
  };
  const labelStyle = {
    display:"block", color:SAGE, fontSize:"10px", fontWeight:"700",
    letterSpacing:"2px", textTransform:"uppercase", marginBottom:"8px",
    fontFamily:"'DM Sans',sans-serif",
  };

  return (
    <div style={{ minHeight:"100vh", display:"flex", fontFamily:"Georgia,serif", overflow:"hidden", position:"relative" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes floatLeaf  { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-12px) rotate(3deg)} }
        @keyframes floatLeaf2 { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-8px) rotate(-2deg)} }
        @keyframes fadeSlide  { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulseDot   { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.6;transform:scale(0.8)} }
        .leaf-a { animation: floatLeaf  7s ease-in-out infinite; }
        .leaf-b { animation: floatLeaf2 9s ease-in-out infinite 1.5s; }
        .leaf-c { animation: floatLeaf  5.5s ease-in-out infinite 3s; }
        .leaf-d { animation: floatLeaf2 8s ease-in-out infinite 0.5s; }
        .fade-in{ animation: fadeSlide 0.65s ease forwards; }
        .sig-input:focus { border-color: ${SAGE} !important; box-shadow:0 0 0 3px rgba(74,122,112,0.14) !important; outline:none; }
        .sig-btn-primary:hover:not(:disabled){ transform:translateY(-1px); box-shadow:0 8px 26px rgba(200,97,74,0.42) !important; }
        .sig-btn-amber:hover:not(:disabled){ transform:translateY(-1px); box-shadow:0 8px 26px rgba(184,130,58,0.38) !important; }
        .role-card:hover{ background:rgba(255,255,255,0.65) !important; transform:translateX(3px); }
        .pulse-dot { animation: pulseDot 2.5s ease-in-out infinite; }
      `}</style>

      {/* ════ LEFT — Form panel (cream + sage accents) ════ */}
      <div style={{
        flex:1, display:"flex", alignItems:"center", justifyContent:"center",
        padding:"48px 40px",
        background:`linear-gradient(170deg, ${CREAM} 0%, #eef5f2 60%, #e6f0ec 100%)`,
        position:"relative", overflow:"hidden",
      }}>
        {/* Botanical watermark art behind form */}
        <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", opacity:0.07, pointerEvents:"none" }}
          viewBox="0 0 500 900" preserveAspectRatio="xMidYMid slice">
          {/* Sweeping stem from bottom-left */}
          <path d="M−10 900 Q80 700 60 500 Q40 300 100 100" stroke={SAGE} strokeWidth="3" fill="none" strokeLinecap="round"/>
          <ellipse cx="55" cy="800" rx="55" ry="20" fill={SAGE} transform="rotate(-20,55,800)"/>
          <ellipse cx="65" cy="700" rx="60" ry="22" fill={SAGE} transform="rotate(18,65,700)"/>
          <ellipse cx="52" cy="600" rx="52" ry="19" fill={SAGE} transform="rotate(-15,52,600)"/>
          <ellipse cx="72" cy="500" rx="48" ry="18" fill={SAGE} transform="rotate(16,72,500)"/>
          <ellipse cx="55" cy="400" rx="44" ry="16" fill={SAGE} transform="rotate(-12,55,400)"/>
          <ellipse cx="80" cy="310" rx="38" ry="15" fill={SAGE} transform="rotate(14,80,310)"/>
          <ellipse cx="88" cy="230" rx="32" ry="13" fill={SAGE} transform="rotate(-10,88,230)"/>
          <ellipse cx="98" cy="160" rx="26" ry="11" fill={SAGE} transform="rotate(10,98,160)"/>
          {/* Fern cluster top-right */}
          <g transform="translate(420,60) rotate(-25)">
            <path d="M0 0 Q-10,60 -25,130" stroke={SAGE} strokeWidth="2" fill="none"/>
            {[20,45,70,95,118].map((y,i)=>(
              <g key={y}>
                <ellipse cx={-6-(i*2)} cy={y} rx={18-(i*2)} ry={8-(i*0.8)} fill={SAGE} transform={`rotate(${-40+i*3},${-6-(i*2)},${y})`}/>
                <ellipse cx={8+(i*1.5)} cy={y-4} rx={16-(i*2)} ry={7-(i*0.7)} fill={SAGE} transform={`rotate(${38-i*3},${8+(i*1.5)},${y-4})`}/>
              </g>
            ))}
          </g>
          {/* Circle motif center-right */}
          <circle cx="420" cy="450" r="120" stroke={SAGE} strokeWidth="1" fill="none" strokeDasharray="5 10"/>
          <circle cx="420" cy="450" r="90" stroke={SAGE} strokeWidth="0.6" fill="none"/>
          {/* Small leaf scattered */}
          <ellipse cx="350" cy="750" rx="30" ry="12" fill={SAGE} transform="rotate(35,350,750)"/>
          <ellipse cx="380" cy="800" rx="25" ry="10" fill={SAGE} transform="rotate(-28,380,800)"/>
        </svg>

        {/* Floating leaf SVGs */}
        <svg className="leaf-a" style={{ position:"absolute", top:"8%", right:"6%", opacity:0.3, pointerEvents:"none" }} width="80" height="80" viewBox="0 0 80 80">
          <path d="M40 70 C12 62 6 32 18 10 C30,-12 68,6 72,32 C76,58 68,78 40,70Z" fill="#6aaa90"/>
          <path d="M40 70 L42 12" stroke={SAGE2} strokeWidth="1.4" fill="none"/>
          <path d="M40 50 Q56 40 64 26" stroke={SAGE2} strokeWidth="1" fill="none"/>
          <path d="M40 50 Q24 40 16 26" stroke={SAGE2} strokeWidth="1" fill="none"/>
          <path d="M40 34 Q52 26 58 14" stroke={SAGE2} strokeWidth="0.8" fill="none"/>
          <path d="M40 34 Q28 26 22 14" stroke={SAGE2} strokeWidth="0.8" fill="none"/>
        </svg>
        <svg className="leaf-b" style={{ position:"absolute", bottom:"10%", right:"4%", opacity:0.22, pointerEvents:"none" }} width="60" height="60" viewBox="0 0 60 60">
          <path d="M30 54 C8 46 4 22 14 6 C24,-10 52,6 54,26 C56,46 52,62 30,54Z" fill="#5a9a80"/>
          <path d="M30 54 L32 8" stroke={SAGE2} strokeWidth="1.2" fill="none"/>
          <path d="M30 38 Q44 30 50 18" stroke={SAGE2} strokeWidth="0.9" fill="none"/>
          <path d="M30 38 Q16 30 10 18" stroke={SAGE2} strokeWidth="0.9" fill="none"/>
        </svg>
        <svg className="leaf-c" style={{ position:"absolute", top:"42%", left:"2%", opacity:0.2, pointerEvents:"none" }} width="65" height="65" viewBox="0 0 65 65">
          <path d="M32 58 C8 50 4 24 16 7 C28,-10 58,8 60,30 C62,52 56,66 32,58Z" fill="#7ab5a0"/>
          <path d="M32 58 L34 9" stroke={SAGE2} strokeWidth="1.2" fill="none"/>
        </svg>

        {/* Form card */}
        <div style={{ width:"100%", maxWidth:"430px", position:"relative", zIndex:2 }}>
          <Link to="/" style={{
            display:"inline-flex", alignItems:"center", gap:"6px", color:SAGE,
            fontSize:"12px", marginBottom:"30px", textDecoration:"none",
            fontFamily:"'DM Sans',sans-serif", fontWeight:"500", transition:"color 0.15s",
          }}
            onMouseEnter={(e)=>e.currentTarget.style.color=SAGE2}
            onMouseLeave={(e)=>e.currentTarget.style.color=SAGE}
          >← Back to Home</Link>

          <h2 style={{ fontFamily:"'Playfair Display',serif", fontWeight:"800", fontSize:"28px", color:"#2d2d2a", margin:"0 0 5px", letterSpacing:"-0.3px" }}>
            {otpSent ? "Verify your email" : "Create account"}
          </h2>
          <p style={{ color:"#9aaa9e", fontSize:"14px", margin:"0 0 28px", fontFamily:"'DM Sans',sans-serif" }}>
            {otpSent
              ? `We sent a code to ${formData.email}`
              : <>Already have one? <Link to="/Login" style={{ color:TERRA, fontWeight:"600", textDecoration:"none" }}>Sign in →</Link></>
            }
          </p>

          {message.text && (
            <div style={{
              padding:"11px 15px", borderRadius:"9px", marginBottom:"18px",
              background: message.type==="success" ? "rgba(74,122,112,0.08)" : "rgba(200,97,74,0.08)",
              border:`1px solid ${message.type==="success" ? "rgba(74,122,112,0.25)" : "rgba(200,97,74,0.25)"}`,
              color: message.type==="success" ? SAGE2 : "#a04030",
              fontSize:"13px", fontFamily:"'DM Sans',sans-serif",
            }}>
              {message.type==="success" ? "✓ " : "⚠ "}{message.text}
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp} style={{ display:"flex", flexDirection:"column", gap:"14px" }}>
              <div>
                <label style={labelStyle}>Full Name</label>
                <input className="sig-input" type="text" name="name" placeholder="John Doe" onChange={handleChange} style={inputStyle}/>
              </div>
              <div>
                <label style={labelStyle}>Email Address</label>
                <input className="sig-input" type="email" name="email" placeholder="you@example.com" onChange={handleChange} style={inputStyle}/>
              </div>
              <div>
                <label style={labelStyle}>Password</label>
                <div style={{ position:"relative" }}>
                  <input className="sig-input" type={showPwd?"text":"password"} name="password" placeholder="Min. 8 characters" onChange={handleChange}
                    style={{ ...inputStyle, paddingRight:"44px" }}/>
                  <button type="button" onClick={()=>setShowPwd(p=>!p)}
                    style={{ position:"absolute", right:"12px", top:"50%", transform:"translateY(-50%)", background:"transparent", border:"none", cursor:"pointer", color:"#9aaa9e", fontSize:"13px", transition:"color 0.15s" }}
                    onMouseEnter={(e)=>e.currentTarget.style.color=SAGE}
                    onMouseLeave={(e)=>e.currentTarget.style.color="#9aaa9e"}
                  >{showPwd?"🙈":"👁"}</button>
                </div>
              </div>
              <div>
                <label style={labelStyle}>Account Role</label>
                <select name="role" value={formData.role} onChange={handleChange}
                  style={{
                    ...inputStyle, appearance:"none", cursor:"pointer",
                    backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(74,122,112,0.6)' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
                    backgroundRepeat:"no-repeat", backgroundPosition:"right 14px center", paddingRight:"38px",
                  }}
                  className="sig-input"
                >
                  <option value="user"      style={{ background:CREAM }}>👤 Member</option>
                  <option value="librarian" style={{ background:CREAM }}>📚 Librarian</option>
                  <option value="admin"     style={{ background:CREAM }}>🛡 Administrator</option>
                </select>
              </div>
              {(formData.role==="admin" || formData.role==="librarian") && (
                <div>
                  <label style={labelStyle}>Secret Access Key</label>
                  <input className="sig-input" type="password" name="secretKey" placeholder="Enter your access key" onChange={handleChange} style={inputStyle}/>
                  <p style={{ color:AMBER, fontSize:"11px", margin:"6px 0 0", fontFamily:"'DM Sans',sans-serif" }}>
                    ⚡ Required for Librarian & Admin roles
                  </p>
                </div>
              )}
              <button type="submit" disabled={loading} className="sig-btn-primary"
                style={{
                  width:"100%", padding:"13px",
                  background: loading ? "#e8e0d5" : `linear-gradient(135deg, ${TERRA}, ${TERRA2})`,
                  border:"none", borderRadius:"9px",
                  color: loading ? "#9aaa9e" : "#fff",
                  fontSize:"14px", fontWeight:"600", cursor:loading?"not-allowed":"pointer",
                  fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.5px",
                  boxShadow: loading ? "none" : `0 4px 18px rgba(200,97,74,0.32)`,
                  transition:"all 0.22s", marginTop:"4px",
                }}>
                {loading ? "Sending OTP…" : "Send Verification Code →"}
              </button>
            </form>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:"16px" }}>
              <div style={{
                padding:"18px", borderRadius:"12px", textAlign:"center",
                background:"rgba(74,122,112,0.06)", border:"1px solid rgba(74,122,112,0.18)",
              }}>
                <p style={{ fontSize:"26px", margin:"0 0 8px" }}>📬</p>
                <p style={{ color:"#7a8e86", fontSize:"13px", margin:0, lineHeight:"1.6", fontFamily:"'DM Sans',sans-serif" }}>
                  Check your inbox and enter the 6-digit code below.
                </p>
              </div>
              <div>
                <label style={labelStyle}>Verification Code</label>
                <input className="sig-input" type="text" placeholder="483920" value={otp}
                  onChange={(e)=>setOtp(e.target.value)} maxLength={6}
                  style={{ ...inputStyle, textAlign:"center", fontSize:"22px", letterSpacing:"10px", fontWeight:"700" }}/>
              </div>
              <button onClick={handleVerifyOtp} disabled={loading} className="sig-btn-amber"
                style={{
                  width:"100%", padding:"13px",
                  background: loading ? "#e8e0d5" : `linear-gradient(135deg, ${AMBER}, #8a6020)`,
                  border:"none", borderRadius:"9px",
                  color: loading ? "#9aaa9e" : "#fff",
                  fontSize:"14px", fontWeight:"600", cursor:loading?"not-allowed":"pointer",
                  fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.5px",
                  boxShadow: loading ? "none" : "0 4px 18px rgba(184,130,58,0.28)",
                  transition:"all 0.22s",
                }}>
                {loading ? "Verifying…" : "✓ Verify & Create Account"}
              </button>
              <button onClick={()=>{setOtpSent(false);setMessage({text:"",type:"" });}}
                style={{ background:"transparent", border:"none", color:SAGE, cursor:"pointer", fontSize:"13px", fontFamily:"'DM Sans',sans-serif", transition:"color 0.15s", padding:"4px" }}
                onMouseEnter={(e)=>e.currentTarget.style.color=SAGE2}
                onMouseLeave={(e)=>e.currentTarget.style.color=SAGE}
              >← Change email / Go back</button>
            </div>
          )}
        </div>
      </div>

      {/* ════ RIGHT — Sage branding panel ════ */}
      <div style={{
        flex:"0 0 40%", display:"flex", flexDirection:"column",
        justifyContent:"space-between", padding:"48px 52px",
        background:`linear-gradient(155deg, #263f39 0%, #2d5e54 35%, ${SAGE} 70%, #5a9080 100%)`,
        borderLeft:"1px solid rgba(74,122,112,0.12)",
        position:"relative", overflow:"hidden",
      }}>
        {/* Botanical SVG background art for right panel */}
        <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", opacity:0.16, pointerEvents:"none" }}
          viewBox="0 0 440 900" preserveAspectRatio="xMidYMid slice">
          {/* Large leaf top-right */}
          <g transform="translate(380,−10) rotate(−15)">
            <path d="M0 0 Q−12,70 −30,150" stroke="#fff" strokeWidth="2.5" fill="none"/>
            {[18,42,68,94,120].map((y,i)=>(
              <g key={y}>
                <ellipse cx={-7-(i*2)} cy={y} rx={19-(i*2)} ry={8-(i*0.7)} fill="#fff" transform={`rotate(${-40+i*3},${-7-(i*2)},${y})`}/>
                <ellipse cx={9+(i*1.5)} cy={y-4} rx={17-(i*2)} ry={7-(i*0.6)} fill="#fff" transform={`rotate(${37-i*3},${9+(i*1.5)},${y-4})`}/>
              </g>
            ))}
          </g>
          {/* Arching stem with leaves left side */}
          <g transform="translate(−5,180)">
            <path d="M30 0 Q70 100 50 220 Q30 340 70 460" stroke="#fff" strokeWidth="2" fill="none"/>
            <ellipse cx="62" cy="80"  rx="35" ry="13" fill="#fff" transform="rotate(22,62,80)"/>
            <ellipse cx="38" cy="160" rx="32" ry="12" fill="#fff" transform="rotate(-18,38,160)"/>
            <ellipse cx="60" cy="240" rx="28" ry="11" fill="#fff" transform="rotate(20,60,240)"/>
            <ellipse cx="40" cy="320" rx="24" ry="10" fill="#fff" transform="rotate(-15,40,320)"/>
          </g>
          {/* Berry branch bottom */}
          <g transform="translate(180,760)">
            <path d="M0 0 Q-28,-55 -8,-120" stroke="#fff" strokeWidth="1.5" fill="none"/>
            <path d="M0 0 Q18,-48 8,-105" stroke="#fff" strokeWidth="1.5" fill="none"/>
            <path d="M0 0 Q38,-38 28,-85" stroke="#fff" strokeWidth="1.2" fill="none"/>
            <circle cx="-8" cy="-120" r="8" fill="#fff"/>
            <circle cx="8"  cy="-105" r="7" fill="#fff"/>
            <circle cx="28" cy="-85"  r="6" fill="#fff"/>
            <circle cx="-22" cy="-90" r="5" fill="#fff"/>
          </g>
          <circle cx="220" cy="440" r="200" stroke="#fff" strokeWidth="0.7" fill="none" strokeDasharray="5 9"/>
          <circle cx="220" cy="440" r="165" stroke="#fff" strokeWidth="0.35" fill="none" strokeDasharray="2 12"/>
        </svg>

        {/* Floating leaves right panel */}
        <svg className="leaf-d" style={{ position:"absolute", top:"30%", right:"5%", opacity:0.28, pointerEvents:"none" }} width="70" height="70" viewBox="0 0 70 70">
          <path d="M35 62 C10 54 5 26 17 8 C29,-10 60,8 63,30 C66,52 60,70 35,62Z" fill="#a0d0bc"/>
          <path d="M35 62 L37 10" stroke="#2d5e54" strokeWidth="1.3" fill="none"/>
          <path d="M35 44 Q50 36 56 22" stroke="#2d5e54" strokeWidth="1" fill="none"/>
          <path d="M35 44 Q20 36 14 22" stroke="#2d5e54" strokeWidth="1" fill="none"/>
        </svg>

        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:"12px", position:"relative", zIndex:2 }}>
          <div style={{
            width:"40px", height:"40px", borderRadius:"10px",
            background:"rgba(255,255,255,0.14)", border:"1px solid rgba(255,255,255,0.25)",
            display:"flex", alignItems:"center", justifyContent:"center",
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
            </svg>
          </div>
          <span style={{ fontFamily:"'Playfair Display',serif", fontWeight:"800", fontSize:"17px", letterSpacing:"4px", color:"#fff" }}>LIBRARIO</span>
        </div>

        {/* Main branding block */}
        <div style={{ position:"relative", zIndex:2 }}>
          <div style={{
            display:"inline-flex", alignItems:"center", gap:"8px",
            padding:"5px 14px", borderRadius:"20px",
            background:"rgba(255,255,255,0.1)", border:"1px solid rgba(255,255,255,0.2)",
            marginBottom:"22px",
          }}>
            <div className="pulse-dot" style={{ width:"6px", height:"6px", borderRadius:"50%", background:"#a8d5c2", boxShadow:"0 0 8px rgba(168,213,194,0.8)" }}/>
            <span style={{ color:"rgba(255,255,255,0.85)", fontSize:"10px", fontFamily:"'DM Sans',sans-serif", fontWeight:"500", letterSpacing:"1.5px" }}>JOIN LIBRARIO</span>
          </div>

          <h2 style={{ fontFamily:"'Playfair Display',serif", fontWeight:"800", fontSize:"clamp(28px,3vw,44px)", color:"#fff", margin:"0 0 14px", lineHeight:"1.1", letterSpacing:"-0.3px" }}>
            Your library,<br/><em style={{ color:"#a8d5c2", fontStyle:"italic" }}>reinvented.</em>
          </h2>
          <p style={{ color:"rgba(255,255,255,0.5)", fontSize:"14px", lineHeight:"1.7", margin:"0 0 32px", maxWidth:"290px", fontFamily:"'DM Sans',sans-serif", fontWeight:"300" }}>
            Smart borrowing, real-time notifications, and a beautifully designed library experience.
          </p>

          {/* Role cards */}
          {[
            { role:"Member",    icon:"👤", desc:"Browse, borrow, and track your books",           color:"rgba(255,255,255,0.85)" },
            { role:"Librarian", icon:"📚", desc:"Manage issues, returns, and member requests",    color:"#f0c96a" },
            { role:"Admin",     icon:"🛡", desc:"Full system control and user management",        color:"#f0a090" },
          ].map(({ role, icon, desc, color }) => (
            <div key={role} className="role-card" style={{
              display:"flex", alignItems:"flex-start", gap:"12px", marginBottom:"12px",
              padding:"10px 14px", borderRadius:"10px",
              background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)",
              transition:"all 0.22s ease", cursor:"default",
            }}>
              <div style={{
                width:"34px", height:"34px", borderRadius:"8px", flexShrink:0,
                background:"rgba(255,255,255,0.1)", border:"1px solid rgba(255,255,255,0.14)",
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:"15px",
              }}>{icon}</div>
              <div>
                <p style={{ color, fontSize:"13px", fontWeight:"700", margin:"0 0 2px", fontFamily:"'DM Sans',sans-serif" }}>{role}</p>
                <p style={{ color:"rgba(255,255,255,0.38)", fontSize:"12px", margin:0, fontFamily:"'DM Sans',sans-serif" }}>{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p style={{ color:"rgba(255,255,255,0.22)", fontSize:"11px", margin:0, fontFamily:"'DM Sans',sans-serif", position:"relative", zIndex:2, borderTop:"1px solid rgba(255,255,255,0.08)", paddingTop:"16px" }}>
          © {new Date().getFullYear()} Librario Library System
        </p>
      </div>
    </div>
  );
}

export default Signup;