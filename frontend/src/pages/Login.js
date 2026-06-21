// frontend/src/pages/Login.js
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

const TERRA  = "#c8614a";
const TERRA2 = "#d4705a";
const SAGE   = "#4a7a70";
const SAGE2  = "#3a6a60";
const CREAM  = "#faf7f2";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ email:"", password:"" });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [showPw, setShowPw]   = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Clear any stale token before attempting login
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");

    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", form);
      if (!res.data || !res.data.token) {
        setError("Login failed. Please try again.");
        setLoading(false);
        return;
      }
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role",  res.data.user.role);
      localStorage.setItem("user",  JSON.stringify(res.data.user));
      // ✅ replace:true prevents back button returning to login
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password.");
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:"100vh", background:CREAM, display:"flex", fontFamily:"Georgia,serif", overflow:"hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes floatLeaf  { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-14px) rotate(4deg)} }
        @keyframes floatLeaf2 { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-9px) rotate(-3deg)} }
        @keyframes fadeSlide  { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        .leaf-a { animation: floatLeaf  7s ease-in-out infinite; }
        .leaf-b { animation: floatLeaf2 9s ease-in-out infinite 1.5s; }
        .leaf-c { animation: floatLeaf  6s ease-in-out infinite 3s; }
        .fade-in{ animation: fadeSlide 0.6s ease forwards; }
        .login-input:focus { border-color: ${SAGE} !important; box-shadow: 0 0 0 3px rgba(74,122,112,0.14) !important; outline:none; }
        .login-btn:hover:not(:disabled){ transform:translateY(-2px); box-shadow:0 10px 30px rgba(200,97,74,0.42) !important; }
        .stat-pill:hover{ background:rgba(255,255,255,0.22) !important; }
      `}</style>

      {/* ════ LEFT — Sage green panel ════ */}
      <div style={{
        flex:1, display:"flex", flexDirection:"column", justifyContent:"space-between",
        padding:"52px 56px",
        background:`linear-gradient(155deg, #263f39 0%, #2d5e54 30%, ${SAGE} 65%, #5a9080 100%)`,
        position:"relative", overflow:"hidden",
      }}>
        {/* Botanical SVG mural */}
        <svg style={{ position:"absolute", inset:0, width:"100%", height:"100%", opacity:0.18, pointerEvents:"none" }}
          viewBox="0 0 560 900" preserveAspectRatio="xMidYMid slice">
          <g transform="translate(520,-20) rotate(-18)">
            <path d="M0 0 Q-15 80 -35 160" stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
            {[20,45,70,95,120,145].map((y,i)=>(
              <g key={y}>
                <ellipse cx={-8-(i*2)} cy={y} rx={20-(i*1.5)} ry={9-(i*0.5)} fill="#fff" transform={`rotate(${-42+i*3},${-8-(i*2)},${y})`}/>
                <ellipse cx={12+(i*1.5)} cy={y-5} rx={18-(i*1.5)} ry={8-(i*0.4)} fill="#fff" transform={`rotate(${38-i*3},${12+(i*1.5)},${y-5})`}/>
              </g>
            ))}
          </g>
          <g transform="translate(-20,320) rotate(8)">
            <path d="M60 0 C40 -90 80 -160 50 -230" stroke="#fff" strokeWidth="2.5" fill="none"/>
            <path d="M60 0 C-40 -10 -80 50 -55 130 C-30 200 60 190 90 130 C120 70 100 20 60 0Z" fill="#fff"/>
            <path d="M60 0 L55 -225" stroke="#1a3830" strokeWidth="1.5" fill="none"/>
            <path d="M40 -50 L-60 -20" stroke="#1a3830" strokeWidth="1.2" fill="none"/>
            <path d="M35 -95 L-65 -70" stroke="#1a3830" strokeWidth="1.2" fill="none"/>
            <path d="M45 -140 L-30 -125" stroke="#1a3830" strokeWidth="1" fill="none"/>
          </g>
          <g transform="translate(20,60)">
            <path d="M0 0 Q60 80 40 180 Q20 280 80 360" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round"/>
            <ellipse cx="55" cy="80"  rx="32" ry="13" fill="#fff" transform="rotate(25,55,80)"/>
            <ellipse cx="30" cy="140" rx="30" ry="12" fill="#fff" transform="rotate(-20,30,140)"/>
            <ellipse cx="55" cy="200" rx="28" ry="12" fill="#fff" transform="rotate(22,55,200)"/>
            <ellipse cx="40" cy="260" rx="25" ry="11" fill="#fff" transform="rotate(-18,40,260)"/>
            <ellipse cx="72" cy="320" rx="22" ry="10" fill="#fff" transform="rotate(20,72,320)"/>
          </g>
          <g transform="translate(200,760)">
            <path d="M0 0 Q-30,-60 -10,-130" stroke="#fff" strokeWidth="1.5" fill="none"/>
            <path d="M0 0 Q20,-50 10,-110" stroke="#fff" strokeWidth="1.5" fill="none"/>
            <path d="M0 0 Q40,-40 30,-90" stroke="#fff" strokeWidth="1.2" fill="none"/>
            <circle cx="-10" cy="-130" r="8" fill="#fff"/>
            <circle cx="10"  cy="-110" r="7" fill="#fff"/>
            <circle cx="30"  cy="-90"  r="6" fill="#fff"/>
            <circle cx="-25" cy="-95"  r="5" fill="#fff"/>
            <circle cx="0"   cy="-75"  r="5" fill="#fff"/>
          </g>
          <circle cx="280" cy="450" r="220" stroke="#fff" strokeWidth="0.7" fill="none" strokeDasharray="5 9"/>
          <circle cx="280" cy="450" r="185" stroke="#fff" strokeWidth="0.4" fill="none" strokeDasharray="2 12"/>
          {[80,180,330,420,520,620,720,820].map((y,i)=>(
            <circle key={y} cx={i%2===0?480:90} cy={y} r="3" fill="#fff" opacity="0.6"/>
          ))}
        </svg>

        {/* Floating leaves */}
        <svg className="leaf-a" style={{ position:"absolute", top:"15%", right:"7%", opacity:0.32, pointerEvents:"none" }} width="90" height="90" viewBox="0 0 90 90">
          <path d="M45 78 C12 68 6 35 18 12 C30,-11 72,6 78,34 C84,62 78,88 45,78Z" fill="#a8d5c2"/>
          <path d="M45 78 L47 14" stroke="#3a6a60" strokeWidth="1.5" fill="none"/>
          <path d="M45 55 Q62 46 72 32" stroke="#3a6a60" strokeWidth="1" fill="none"/>
          <path d="M45 55 Q28 46 18 32" stroke="#3a6a60" strokeWidth="1" fill="none"/>
          <path d="M45 38 Q58 30 66 18" stroke="#3a6a60" strokeWidth="0.8" fill="none"/>
          <path d="M45 38 Q32 30 24 18" stroke="#3a6a60" strokeWidth="0.8" fill="none"/>
        </svg>
        <svg className="leaf-b" style={{ position:"absolute", bottom:"24%", right:"9%", opacity:0.25, pointerEvents:"none" }} width="65" height="65" viewBox="0 0 65 65">
          <path d="M32 58 C8 48 4 24 14 8 C24,-8 56,6 58,28 C60,50 56,68 32,58Z" fill="#8ec5b0"/>
          <path d="M32 58 L34 10" stroke="#4a7a70" strokeWidth="1.2" fill="none"/>
          <path d="M32 40 Q46 32 52 20" stroke="#4a7a70" strokeWidth="0.9" fill="none"/>
          <path d="M32 40 Q18 32 12 20" stroke="#4a7a70" strokeWidth="0.9" fill="none"/>
        </svg>
        <svg className="leaf-c" style={{ position:"absolute", top:"52%", left:"4%", opacity:0.28, pointerEvents:"none" }} width="75" height="75" viewBox="0 0 75 75">
          <path d="M37 65 C10 56 4 28 16 10 C28,-8 64,8 68,32 C72,56 64,74 37,65Z" fill="#b0d8c5"/>
          <path d="M37 65 L39 12" stroke="#3a6a60" strokeWidth="1.3" fill="none"/>
          <path d="M37 45 Q52 36 60 22" stroke="#3a6a60" strokeWidth="1" fill="none"/>
          <path d="M37 45 Q22 36 14 22" stroke="#3a6a60" strokeWidth="1" fill="none"/>
        </svg>

        {/* Logo */}
        <div style={{ position:"relative", zIndex:2 }}>
          <div style={{ display:"flex", alignItems:"center", gap:"14px" }}>
            <div style={{ width:"50px", height:"50px", borderRadius:"14px", background:"rgba(255,255,255,0.15)", border:"1px solid rgba(255,255,255,0.28)", backdropFilter:"blur(8px)", display:"flex", alignItems:"center", justifyContent:"center" }}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
            </div>
            <div>
              <p style={{ color:"#fff", fontFamily:"'Playfair Display',serif", fontWeight:"700", fontSize:"20px", margin:0, letterSpacing:"3px" }}>LIBRARIO</p>
              <p style={{ color:"rgba(255,255,255,0.45)", fontSize:"10px", margin:0, letterSpacing:"2.5px", fontFamily:"'DM Sans',sans-serif" }}>LIBRARY MANAGEMENT</p>
            </div>
          </div>
        </div>

        {/* Hero copy */}
        <div style={{ position:"relative", zIndex:2 }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:"8px", padding:"5px 14px", borderRadius:"20px", background:"rgba(255,255,255,0.1)", border:"1px solid rgba(255,255,255,0.18)", marginBottom:"22px" }}>
            <div style={{ width:"6px", height:"6px", borderRadius:"50%", background:"#a8d5c2", boxShadow:"0 0 8px rgba(168,213,194,0.8)" }}/>
            <span style={{ color:"rgba(255,255,255,0.85)", fontSize:"11px", fontFamily:"'DM Sans',sans-serif", fontWeight:"500", letterSpacing:"1.5px" }}>YOUR READING SANCTUARY</span>
          </div>
          <h1 style={{ color:"#fff", fontSize:"clamp(36px,3.5vw,50px)", fontFamily:"'Playfair Display',serif", fontWeight:"900", lineHeight:"1.12", margin:"0 0 18px", letterSpacing:"-0.5px" }}>
            Where every<br/><em style={{ color:"#a8d5c2", fontStyle:"italic" }}>story</em> finds<br/>its home.
          </h1>
          <p style={{ color:"rgba(255,255,255,0.58)", fontSize:"15px", lineHeight:"1.75", maxWidth:"340px", fontFamily:"'DM Sans',sans-serif", fontWeight:"300", margin:"0 0 40px" }}>
            Borrow books, track your reading, get AI assistance, and manage your library experience all in one place.
          </p>
          <div style={{ display:"flex", gap:"14px" }}>
            {[{num:"30+",label:"BOOKS",icon:"📚"},{num:"3",label:"PLANS",icon:"✦"},{num:"24/7",label:"AI SUPPORT",icon:"🤖"}].map((s)=>(
              <div className="stat-pill" key={s.label} style={{ flex:1, padding:"16px 12px", borderRadius:"14px", background:"rgba(255,255,255,0.1)", border:"1px solid rgba(255,255,255,0.16)", transition:"all 0.25s ease", textAlign:"center" }}>
                <p style={{ margin:"0 0 5px", fontSize:"16px" }}>{s.icon}</p>
                <p style={{ color:"#fff", fontFamily:"'Playfair Display',serif", fontWeight:"700", fontSize:"20px", margin:"0 0 3px" }}>{s.num}</p>
                <p style={{ color:"rgba(255,255,255,0.45)", fontSize:"9px", margin:0, fontFamily:"'DM Sans',sans-serif", letterSpacing:"1.5px" }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer quote */}
        <div style={{ position:"relative", zIndex:2, borderTop:"1px solid rgba(255,255,255,0.1)", paddingTop:"20px" }}>
          <p style={{ color:"rgba(255,255,255,0.32)", fontSize:"12px", fontFamily:"'DM Sans',sans-serif", margin:0, fontStyle:"italic" }}>
            "A reader lives a thousand lives before he dies." — George R.R. Martin
          </p>
        </div>
      </div>

      {/* ════ RIGHT — Login form ════ */}
      <div style={{ width:"460px", flexShrink:0, display:"flex", flexDirection:"column", justifyContent:"center", padding:"60px 50px", background:CREAM, position:"relative", overflow:"hidden" }}>
        {/* Watermark botanical */}
        <svg style={{ position:"absolute", bottom:"-50px", right:"-50px", opacity:0.055, pointerEvents:"none" }} width="300" height="300" viewBox="0 0 200 200">
          <path d="M100 185 C35 165 15 100 32 38 C49,-24 155,-2 168,62 C181,126 165,205 100,185Z" fill={SAGE}/>
          <path d="M100 185 L103 32" stroke={SAGE2} strokeWidth="2.5" fill="none"/>
          <path d="M100 130 Q142 108 158 72" stroke={SAGE2} strokeWidth="1.8" fill="none"/>
          <path d="M100 100 Q58 78 42 42" stroke={SAGE2} strokeWidth="1.8" fill="none"/>
          <path d="M100 72 Q130 55 145 28" stroke={SAGE2} strokeWidth="1.4" fill="none"/>
          <path d="M100 72 Q70 55 55 28" stroke={SAGE2} strokeWidth="1.4" fill="none"/>
        </svg>
        <svg style={{ position:"absolute", top:"-25px", left:"-25px", opacity:0.04, pointerEvents:"none" }} width="200" height="200" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="85" stroke={SAGE} strokeWidth="1.2" fill="none" strokeDasharray="6 9"/>
          <circle cx="100" cy="100" r="58" stroke={SAGE} strokeWidth="0.7" fill="none"/>
        </svg>

        <div style={{ position:"relative", zIndex:1 }}>
          <h2 style={{ color:"#2d2d2a", fontSize:"30px", fontFamily:"'Playfair Display',serif", fontWeight:"700", margin:"0 0 6px" }}>Welcome back</h2>
          <p style={{ color:"#9aaa9e", fontSize:"14px", margin:"0 0 34px", fontFamily:"'DM Sans',sans-serif" }}>
            No account?{" "}
            <Link to="/signup" style={{ color:TERRA, textDecoration:"none", fontWeight:"600" }}>Create one free →</Link>
          </p>

          {error && (
            <div style={{ background:`${TERRA}10`, border:`1px solid ${TERRA}30`, borderRadius:"10px", padding:"12px 16px", marginBottom:"20px", color:TERRA, fontSize:"14px", fontFamily:"'DM Sans',sans-serif" }}>
              ⚠ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom:"18px" }}>
              <label style={lbl}>Email address</label>
              <input className="login-input" type="email" required value={form.email}
                onChange={(e)=>setForm({...form,email:e.target.value})}
                placeholder="you@example.com" style={inp}/>
            </div>

            <div style={{ marginBottom:"10px" }}>
              <label style={lbl}>Password</label>
              <div style={{ position:"relative" }}>
                <input className="login-input" type={showPw?"text":"password"} required value={form.password}
                  onChange={(e)=>setForm({...form,password:e.target.value})}
                  placeholder="••••••••" style={{...inp,paddingRight:"44px"}}/>
                <button type="button" onClick={()=>setShowPw(!showPw)} style={{ position:"absolute", right:"12px", top:"50%", transform:"translateY(-50%)", background:"none", border:"none", cursor:"pointer", color:"#9aaa9e", fontSize:"16px" }}>
                  {showPw?"🙈":"👁️"}
                </button>
              </div>
            </div>

            <div style={{ textAlign:"right", marginBottom:"28px" }}>
              <Link to="/forgot-password" style={{ color:SAGE, fontSize:"13px", fontFamily:"'DM Sans',sans-serif", textDecoration:"none", fontWeight:"500" }}>Forgot password?</Link>
            </div>

            <button className="login-btn" type="submit" disabled={loading} style={{
              width:"100%", padding:"15px",
              background: loading ? "#e8e0d5" : `linear-gradient(135deg, ${TERRA}, ${TERRA2})`,
              border:"none", borderRadius:"12px",
              color: loading ? "#9aaa9e" : "#fff",
              fontWeight:"600", fontSize:"16px",
              cursor: loading ? "not-allowed" : "pointer",
              boxShadow: loading ? "none" : `0 4px 20px ${TERRA}35`,
              transition:"all 0.25s ease",
              fontFamily:"'DM Sans',sans-serif",
            }}>
              {loading ? "Signing in…" : "Sign in →"}
            </button>

            <div style={{ display:"flex", alignItems:"center", gap:"12px", margin:"22px 0 0" }}>
              <div style={{ flex:1, height:"1px", background:"rgba(74,122,112,0.15)" }}/>
              <span style={{ color:"#b0bfb8", fontSize:"11px", fontFamily:"'DM Sans',sans-serif", letterSpacing:"1px" }}>SECURED BY LIBRARIO</span>
              <div style={{ flex:1, height:"1px", background:"rgba(74,122,112,0.15)" }}/>
            </div>
            <p style={{ textAlign:"center", margin:"10px 0 0", color:SAGE, fontSize:"12px", fontFamily:"'DM Sans',sans-serif", fontWeight:"500" }}>🔒 SSL Encrypted · 100% Private</p>
          </form>
        </div>
      </div>
    </div>
  );
}

const lbl = { display:"block", color:SAGE, fontSize:"12px", marginBottom:"8px", fontWeight:"600", fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.5px" };
const inp = { width:"100%", padding:"13px 16px", background:"#fff", border:"1.5px solid rgba(74,122,112,0.2)", borderRadius:"10px", color:"#2d2d2a", fontSize:"15px", outline:"none", boxSizing:"border-box", transition:"all 0.2s", fontFamily:"'DM Sans',sans-serif" };