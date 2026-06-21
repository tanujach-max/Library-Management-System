// frontend/src/pages/Home.js
import { useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import axios from "axios";

/* ── PALETTE ── */
const C = {
  cream:     "#f5f0e8",
  creamDark: "#ede7d9",
  creamDeep: "#e0d8c8",
  sage:      "#5f7a6e",
  sageMid:   "#7a9e8e",
  sageLight: "#a8c5b5",
  sagePale:  "#d4e6dc",
  coral:     "#d96b5a",
  coralLight:"#e8957f",
  coralPale: "#f2d5ce",
  brown:     "#4a3728",
  brownMid:  "#7a5c48",
  brownLight:"#b8967a",
  sand:      "#c9b99a",
  text:      "#2d2520",
  textMid:   "#5c4a3c",
  textMuted: "#9a8878",
};

/* ── FONTS via @import ── */
const fontImport = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,800;1,400;1,600&family=DM+Sans:wght@300;400;500;600&display=swap');
`;

/* ══════════════════════════════════════════
   PUBLIC CHATBOT
══════════════════════════════════════════ */
function HomeChatbot() {
  const [open, setOpen]     = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! I'm Librario 📚 Ask me anything about this library — features, membership plans, how to get started, and more!" }
  ]);
  const [input, setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef             = useRef(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setMessages((p) => [...p, { role:"user", content:text }]);
    setInput("");
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/public-chat", {
        message: text,
        history: messages.slice(-6),
      });
      setMessages((p) => [...p, { role:"assistant", content: res.data.reply }]);
    } catch (err) {
      const msg = err.response?.status === 429
        ? "You've reached the guest limit! Sign up to keep chatting 🚀"
        : "Oops, something went wrong. Please try again.";
      setMessages((p) => [...p, { role:"assistant", content: msg }]);
    } finally { setLoading(false); }
  };

  const handleKey = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };

  return (
    <>
      <button
        onClick={() => setOpen((p) => !p)}
        title="Chat with Librario"
        style={{
          position:"fixed", bottom:"28px", right:"28px", zIndex:1000,
          width:"54px", height:"54px", borderRadius:"50%",
          background:`linear-gradient(135deg, ${C.sage}, ${C.sageMid})`,
          border:`2px solid ${C.sageLight}`,
          cursor:"pointer", fontSize:"20px",
          display:"flex", alignItems:"center", justifyContent:"center",
          boxShadow:`0 4px 20px rgba(95,122,110,0.35)`,
          transition:"transform 0.2s, box-shadow 0.2s",
        }}
        onMouseEnter={(e) => { e.currentTarget.style.transform="scale(1.1)"; e.currentTarget.style.boxShadow=`0 6px 28px rgba(95,122,110,0.5)`; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform="scale(1)"; e.currentTarget.style.boxShadow=`0 4px 20px rgba(95,122,110,0.35)`; }}
      >
        {open ? "✕" : "💬"}
      </button>

      {open && (
        <div style={{
          position:"fixed", bottom:"96px", right:"28px", zIndex:1000,
          width:"340px", maxHeight:"500px",
          background:C.cream, border:`1px solid ${C.creamDeep}`,
          borderRadius:"18px", display:"flex", flexDirection:"column",
          boxShadow:`0 16px 50px rgba(74,55,40,0.18)`,
          overflow:"hidden", fontFamily:"'DM Sans', sans-serif",
        }}>
          {/* Header */}
          <div style={{
            background:C.sage, padding:"14px 18px",
            display:"flex", alignItems:"center", gap:"10px",
          }}>
            <div style={{
              width:"34px", height:"34px", borderRadius:"50%",
              background:"rgba(255,255,255,0.15)",
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:"16px",
              border:`1px solid rgba(255,255,255,0.2)`,
            }}>📚</div>
            <div>
              <p style={{ color:"#fff", fontWeight:"700", fontSize:"13.5px", margin:0, fontFamily:"'Playfair Display',serif", letterSpacing:"0.5px" }}>Librario</p>
              <p style={{ color:"rgba(255,255,255,0.6)", fontSize:"10px", margin:0, letterSpacing:"1px" }}>Ask me anything</p>
            </div>
            <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:"5px" }}>
              <div style={{ width:"6px", height:"6px", borderRadius:"50%", background:C.coralLight }} />
              <span style={{ color:"rgba(255,255,255,0.65)", fontSize:"10px" }}>Online</span>
            </div>
          </div>

          {/* Messages */}
          <div style={{
            flex:1, overflowY:"auto", padding:"14px",
            display:"flex", flexDirection:"column", gap:"10px",
            maxHeight:"300px", background:C.cream,
          }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display:"flex", justifyContent: m.role==="user" ? "flex-end" : "flex-start" }}>
                <div style={{
                  maxWidth:"82%", padding:"10px 14px",
                  borderRadius: m.role==="user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                  background: m.role==="user" ? C.sage : "#fff",
                  color: m.role==="user" ? "#fff" : C.textMid,
                  fontSize:"13px", lineHeight:"1.55",
                  border: m.role==="assistant" ? `1px solid ${C.creamDeep}` : "none",
                  boxShadow: m.role==="assistant" ? `0 2px 8px rgba(74,55,40,0.06)` : "none",
                }}>
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display:"flex", justifyContent:"flex-start" }}>
                <div style={{ padding:"10px 14px", borderRadius:"16px 16px 16px 4px", background:"#fff", border:`1px solid ${C.creamDeep}`, color:C.textMuted, fontSize:"13px" }}>
                  Librario is typing…
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{
            padding:"10px 12px",
            borderTop:`1px solid ${C.creamDeep}`,
            display:"flex", gap:"8px", alignItems:"center",
            background:"#fff",
          }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask about features, plans…"
              style={{
                flex:1, padding:"9px 13px",
                background:C.cream,
                border:`1px solid ${C.creamDeep}`,
                borderRadius:"10px", color:C.textMid, fontSize:"13px",
                outline:"none", fontFamily:"'DM Sans',sans-serif",
                transition:"border-color 0.15s",
              }}
              onFocus={(e) => e.target.style.borderColor = C.sageMid}
              onBlur={(e) => e.target.style.borderColor = C.creamDeep}
            />
            <button
              onClick={send}
              disabled={loading || !input.trim()}
              style={{
                width:"37px", height:"37px", borderRadius:"10px",
                background: loading || !input.trim() ? C.creamDeep : C.sage,
                border:"none", cursor: loading || !input.trim() ? "not-allowed" : "pointer",
                color:"#fff", fontSize:"14px",
                display:"flex", alignItems:"center", justifyContent:"center",
                flexShrink:0, transition:"all 0.15s",
              }}
            >➤</button>
          </div>

          <div style={{ padding:"7px 14px 11px", background:"#fff", textAlign:"center" }}>
            <p style={{ color:C.textMuted, fontSize:"10px", margin:0, fontFamily:"'DM Sans',sans-serif" }}>
              Guest mode · 20 questions/hour ·{" "}
              <span style={{ color:C.coral, cursor:"pointer", fontWeight:"600" }} onClick={() => window.location.href="/signup"}>
                Sign up for more →
              </span>
            </p>
          </div>
        </div>
      )}
    </>
  );
}

/* ══════════════════════════════════════════
   HOME PAGE
══════════════════════════════════════════ */
function Home() {
  const navigate = useNavigate();

  return (
    <>
      <style>{fontImport}</style>
      <div style={{ backgroundColor:C.cream, color:C.text, fontFamily:"'DM Sans','Segoe UI',sans-serif", overflowX:"hidden" }}>

        {/* ── NAVBAR ── */}
        <nav style={{
          position:"sticky", top:0, zIndex:100,
          display:"flex", alignItems:"center", justifyContent:"space-between",
          padding:"0 clamp(28px,6%,96px)", height:"68px",
          background:"rgba(245,240,232,0.97)",
          borderBottom:`1px solid ${C.creamDeep}`,
          backdropFilter:"blur(16px)",
        }}>
          <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
            <div style={{
              width:"34px", height:"34px", borderRadius:"9px",
              background:C.sage,
              display:"flex", alignItems:"center", justifyContent:"center",
              boxShadow:`0 2px 10px rgba(95,122,110,0.25)`,
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
            </div>
            <span style={{ fontFamily:"'Playfair Display',serif", fontWeight:"700", fontSize:"18px", color:C.brown, letterSpacing:"0.3px" }}>Librario</span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
            <button
              onClick={() => navigate("/login")}
              style={{
                padding:"8px 22px", background:"transparent",
                border:`1px solid ${C.creamDeep}`, borderRadius:"7px",
                color:C.textMid, fontSize:"13.5px", fontWeight:"500",
                cursor:"pointer", transition:"all 0.18s", fontFamily:"'DM Sans',sans-serif",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor=C.sage; e.currentTarget.style.color=C.sage; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor=C.creamDeep; e.currentTarget.style.color=C.textMid; }}
            >Log In</button>
            <button
              onClick={() => navigate("/signup")}
              style={{
                padding:"8px 22px",
                background:C.sage,
                border:"none", borderRadius:"7px",
                color:"#fff", fontSize:"13.5px", fontWeight:"600",
                cursor:"pointer", transition:"all 0.18s", fontFamily:"'DM Sans',sans-serif",
                boxShadow:`0 2px 12px rgba(95,122,110,0.3)`,
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background=C.brown; e.currentTarget.style.boxShadow=`0 4px 18px rgba(74,55,40,0.3)`; }}
              onMouseLeave={(e) => { e.currentTarget.style.background=C.sage; e.currentTarget.style.boxShadow=`0 2px 12px rgba(95,122,110,0.3)`; }}
            >Get Started</button>
          </div>
        </nav>

        {/* ── HERO ── */}
        <section style={{
          padding:"80px clamp(28px,6%,96px) 80px",
          backgroundImage:"url('https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=1600')",
          backgroundSize:"cover", backgroundPosition:"center",
          display:"grid", gridTemplateColumns:"1fr 1fr",
          gap:"60px", alignItems:"center",
          minHeight:"88vh",
          position:"relative", overflow:"hidden",
        }}>
          {/* Warm cream overlay so text stays readable */}
          <div style={{ position:"absolute", inset:0, background:"linear-gradient(120deg, rgba(245,240,232,0.93) 0%, rgba(237,231,217,0.88) 45%, rgba(245,240,232,0.75) 100%)", pointerEvents:"none" }} />

          {/* Left: Text */}
          <div style={{ position:"relative", zIndex:2 }}>
            <div style={{
              display:"inline-flex", alignItems:"center", gap:"8px",
              padding:"5px 14px", borderRadius:"20px",
              background:C.sagePale, border:`1px solid ${C.sageLight}`,
              marginBottom:"28px",
            }}>
              <span style={{ color:C.sage, fontSize:"11px", fontWeight:"600", letterSpacing:"2px", textTransform:"uppercase" }}>Library Management</span>
            </div>

            <h1 style={{
              fontFamily:"'Playfair Display',serif", fontWeight:"800",
              fontSize:"clamp(38px,5vw,62px)", lineHeight:"1.1",
              color:C.brown, margin:"0 0 24px", letterSpacing:"-0.5px",
            }}>
              The smarter way<br />
              to <em style={{ color:C.coral, fontStyle:"italic" }}>run</em> your{" "}
              <span style={{ color:C.sage }}>library</span>
            </h1>

            <p style={{
              fontSize:"16px", lineHeight:"1.75",
              color:C.textMid, maxWidth:"440px",
              margin:"0 0 40px", fontWeight:"300",
            }}>
              Streamline borrowing, automate overdue tracking, and manage your entire
              library from one beautiful dashboard — built for admins, librarians, and members alike.
            </p>

            <div style={{ display:"flex", gap:"12px", flexWrap:"wrap", alignItems:"center", marginBottom:"52px" }}>
              <button
                onClick={() => navigate("/signup")}
                style={{
                  padding:"13px 30px",
                  background:C.sage,
                  border:"none", borderRadius:"8px",
                  color:"#fff", fontSize:"14px", fontWeight:"600",
                  cursor:"pointer", transition:"all 0.2s",
                  boxShadow:`0 4px 18px rgba(95,122,110,0.3)`,
                  fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.3px",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background=C.brown; e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow=`0 8px 28px rgba(74,55,40,0.28)`; }}
                onMouseLeave={(e) => { e.currentTarget.style.background=C.sage; e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow=`0 4px 18px rgba(95,122,110,0.3)`; }}
              >Start Free Today →</button>
              <button
                onClick={() => navigate("/login")}
                style={{
                  padding:"13px 30px",
                  background:"transparent",
                  border:`1px solid ${C.sand}`, borderRadius:"8px",
                  color:C.textMid, fontSize:"14px", fontWeight:"500",
                  cursor:"pointer", transition:"all 0.2s",
                  fontFamily:"'DM Sans',sans-serif",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor=C.brownMid; e.currentTarget.style.color=C.brown; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor=C.sand; e.currentTarget.style.color=C.textMid; }}
              >Sign In</button>
            </div>

            {/* Stats strip */}
            <div style={{ display:"flex", gap:"0", flexWrap:"wrap" }}>
              {[["1,000+","Books Catalogued"], ["500+","Active Members"], ["99.9%","Uptime"]].map(([val, label], i) => (
                <div key={label} style={{
                  paddingRight:"28px", marginRight:"28px",
                  borderRight: i < 2 ? `1px solid ${C.creamDeep}` : "none",
                }}>
                  <p style={{ fontFamily:"'Playfair Display',serif", color:C.brown, fontSize:"26px", fontWeight:"700", margin:0, letterSpacing:"-0.5px" }}>{val}</p>
                  <p style={{ color:C.textMuted, fontSize:"11px", margin:"3px 0 0", letterSpacing:"1px", textTransform:"uppercase", fontWeight:"500" }}>{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Visual card */}
          <div style={{ position:"relative", zIndex:2 }}>
            {/* Main card */}
            <div style={{
              borderRadius:"20px", overflow:"hidden",
              background:C.sage,
              padding:"48px 40px",
              display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
              minHeight:"380px",
              position:"relative",
              boxShadow:`0 20px 60px rgba(95,122,110,0.22)`,
            }}>
              {/* Circle decorations */}
              <div style={{ position:"absolute", top:"-40px", right:"-40px", width:"160px", height:"160px", borderRadius:"50%", background:C.brownLight, opacity:0.3 }} />
              <div style={{ position:"absolute", bottom:"-30px", left:"-30px", width:"120px", height:"120px", borderRadius:"50%", background:C.sageMid, opacity:0.4 }} />

              <div style={{
                width:"52px", height:"52px", borderRadius:"50%",
                background:"rgba(255,255,255,0.2)",
                display:"flex", alignItems:"center", justifyContent:"center",
                marginBottom:"20px", border:"2px solid rgba(255,255,255,0.3)",
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              </div>
              <p style={{ fontFamily:"'Playfair Display',serif", color:"#fff", fontSize:"22px", fontWeight:"600", textAlign:"center", margin:0, lineHeight:1.4 }}>
                Crafted with<br />care & clarity
              </p>
              <p style={{ color:"rgba(255,255,255,0.6)", fontSize:"13px", marginTop:"12px", textAlign:"center" }}>
                Everything your library needs, beautifully designed
              </p>
            </div>

            {/* Floating badge */}
            <div style={{
              position:"absolute", bottom:"-18px", left:"28px",
              background:C.cream, border:`1px solid ${C.creamDeep}`,
              borderRadius:"14px", padding:"12px 18px",
              display:"flex", alignItems:"center", gap:"10px",
              boxShadow:`0 8px 28px rgba(74,55,40,0.12)`,
            }}>
              <div style={{ width:"32px", height:"32px", borderRadius:"8px", background:C.coralPale, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"16px" }}>📚</div>
              <div>
                <p style={{ margin:0, color:C.brown, fontSize:"12px", fontWeight:"700" }}>1,000+ Books</p>
                <p style={{ margin:0, color:C.textMuted, fontSize:"11px" }}>Ready to borrow</p>
              </div>
            </div>

            {/* Small accent card */}
            <div style={{
              position:"absolute", top:"20px", right:"-20px",
              background:C.coralPale, border:`1px solid ${C.coral}22`,
              borderRadius:"12px", padding:"12px 16px",
              boxShadow:`0 6px 20px rgba(217,107,90,0.15)`,
            }}>
              <p style={{ margin:0, color:C.coral, fontSize:"11px", fontWeight:"700", letterSpacing:"0.5px" }}>✓ Role-Based Access</p>
              <p style={{ margin:0, color:C.textMuted, fontSize:"10px", marginTop:"2px" }}>Admin · Librarian · Member</p>
            </div>
          </div>
        </section>

        {/* ── STATS BANNER ── */}
        <section style={{
          background:C.coral,
          padding:"48px clamp(28px,6%,96px)",
          display:"grid", gridTemplateColumns:"repeat(4,1fr)",
          gap:"20px", textAlign:"center",
        }}>
          {[["1,000+","Books Managed","total catalog"], ["500+","Active Users","& growing"], ["99%","Uptime","guaranteed"], ["< 1s","Response","avg latency"]].map(([val, label, sub]) => (
            <div key={label} style={{ borderRight: "1px solid rgba(255,255,255,0.18)", padding:"0 16px" }}>
              <p style={{ fontFamily:"'Playfair Display',serif", fontSize:"36px", fontWeight:"700", color:"#fff", margin:0, letterSpacing:"-0.5px" }}>{val}</p>
              <p style={{ color:"rgba(255,255,255,0.85)", fontSize:"13px", fontWeight:"600", margin:"5px 0 3px" }}>{label}</p>
              <p style={{ color:"rgba(255,255,255,0.5)", fontSize:"10px", margin:0, letterSpacing:"1.5px", textTransform:"uppercase" }}>{sub}</p>
            </div>
          ))}
        </section>

        {/* ── FEATURES ── */}
        <section style={{ padding:"96px clamp(28px,6%,96px)", background:"#fff" }}>
          <div style={{ marginBottom:"56px" }}>
            <p style={{ color:C.coral, fontSize:"11px", fontWeight:"700", letterSpacing:"3px", margin:"0 0 12px", textTransform:"uppercase" }}>What We Offer</p>
            <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:"clamp(28px,4vw,44px)", fontWeight:"700", color:C.brown, margin:0 }}>
              Built for libraries that care
            </h2>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"20px" }}>
            {[
              { bg:C.creamDark,  icon:"🔐", title:"Role-Based Access",    desc:"Admin, Librarian, and Member roles with secure JWT authentication and permission-scoped views." },
              { bg:C.sagePale,   icon:"📅", title:"Borrow & Fine Engine", desc:"Automated due dates, overdue detection, and dynamic fine calculation out of the box." },
              { bg:C.coralPale,  icon:"📊", title:"Live Analytics",       desc:"Real-time dashboards with borrow trends, member activity, and inventory insights." },
              { bg:C.sagePale,   icon:"🔔", title:"Smart Notifications",  desc:"Instant alerts for due dates, request updates, and admin actions delivered in-app." },
              { bg:C.coralPale,  icon:"🏷️", title:"Membership Plans",     desc:"Flexible plan tiers with customizable borrowing limits and durations." },
              { bg:C.creamDark,  icon:"🤖", title:"AI Chatbot (Librario)",desc:"Built-in assistant for members to browse, ask questions, and get instant help 24/7." },
            ].map(({ bg, icon, title, desc }) => (
              <div
                key={title}
                style={{
                  background:bg, borderRadius:"16px",
                  padding:"28px 24px",
                  border:`1px solid transparent`,
                  transition:"all 0.22s",
                  cursor:"default",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.transform="translateY(-4px)"; e.currentTarget.style.boxShadow=`0 12px 36px rgba(74,55,40,0.12)`; e.currentTarget.style.borderColor=C.sand; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="none"; e.currentTarget.style.borderColor="transparent"; }}
              >
                <div style={{
                  width:"42px", height:"42px", borderRadius:"10px",
                  background:"rgba(255,255,255,0.6)",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:"20px", marginBottom:"16px",
                }}>{icon}</div>
                <h3 style={{ fontFamily:"'Playfair Display',serif", fontSize:"16px", fontWeight:"700", color:C.brown, margin:"0 0 10px" }}>{title}</h3>
                <p style={{ color:C.textMid, fontSize:"13.5px", margin:0, lineHeight:"1.65", fontWeight:"300" }}>{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── TESTIMONIAL ── */}
        <section style={{
          padding:"80px clamp(28px,6%,96px)",
          background:C.sage,
          textAlign:"center",
        }}>
          <p style={{ fontFamily:"'Playfair Display',serif", fontSize:"32px", color:"rgba(255,255,255,0.35)", margin:"0 0 20px", lineHeight:1 }}>"</p>
          <blockquote style={{
            fontFamily:"'Playfair Display',serif", fontSize:"clamp(20px,3vw,28px)",
            fontWeight:"400", fontStyle:"italic",
            color:"#fff", maxWidth:"680px", margin:"0 auto 28px",
            lineHeight:1.5,
          }}>
            Switching to Librario transformed how we manage borrowing requests — our team saves hours every week.
          </blockquote>
          <p style={{ color:"rgba(255,255,255,0.6)", fontSize:"13px", margin:0, fontWeight:"600", letterSpacing:"0.3px" }}>Priya Mehta &nbsp;·&nbsp; Head Librarian, City Public Library</p>
        </section>

        {/* ── GALLERY ── */}
        <section style={{ padding:"96px clamp(28px,6%,96px)", background:C.cream }}>
          <div style={{ textAlign:"center", marginBottom:"48px" }}>
            <p style={{ color:C.brownMid, fontSize:"11px", fontWeight:"700", letterSpacing:"3px", margin:"0 0 12px", textTransform:"uppercase" }}>Gallery</p>
            <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:"clamp(26px,3.5vw,40px)", fontWeight:"700", color:C.brown, margin:0 }}>The library experience</h2>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:"14px" }}>
            {[
              "https://images.unsplash.com/photo-1512820790803-83ca734da794",
              "https://images.unsplash.com/photo-1521587760476-6c12a4b040da",
              "https://images.unsplash.com/photo-1507842217343-583bb7270b66",
              "https://images.unsplash.com/photo-1481627834876-b7833e8f5570",
              "https://images.unsplash.com/photo-1495446815901-a7297e633e8d",
              "https://images.unsplash.com/photo-1472289065668-ce650ac443d2",
            ].map((src, i) => (
              <div key={i} style={{ borderRadius:"12px", overflow:"hidden", transition:"all 0.22s" }}
                onMouseEnter={(e) => { e.currentTarget.style.transform="scale(1.03)"; e.currentTarget.style.boxShadow=`0 10px 32px rgba(74,55,40,0.18)`; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform="scale(1)"; e.currentTarget.style.boxShadow="none"; }}
              >
                <img src={`${src}?w=600`} alt={`library-${i}`} style={{ width:"100%", height:"200px", objectFit:"cover", display:"block" }} />
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA ── */}
        <section style={{
          padding:"80px clamp(28px,6%,96px)",
          background:C.creamDark,
          display:"flex", alignItems:"center", justifyContent:"space-between",
          flexWrap:"wrap", gap:"32px",
          borderTop:`1px solid ${C.creamDeep}`,
        }}>
          <div>
            <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:"clamp(24px,3.5vw,40px)", fontWeight:"700", color:C.brown, margin:"0 0 8px" }}>
              Ready to bloom?
            </h2>
            <p style={{ color:C.textMuted, fontSize:"14px", margin:0, fontWeight:"300" }}>Let's build something beautiful together</p>
          </div>
          <button
            onClick={() => navigate("/signup")}
            style={{
              padding:"14px 36px",
              background:C.brown,
              border:`2px solid ${C.brown}`, borderRadius:"8px",
              color:"#fff", fontSize:"14.5px", fontWeight:"600",
              cursor:"pointer", transition:"all 0.2s",
              fontFamily:"'DM Sans',sans-serif", letterSpacing:"0.3px",
              boxShadow:`0 4px 16px rgba(74,55,40,0.22)`,
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background="transparent"; e.currentTarget.style.color=C.brown; }}
            onMouseLeave={(e) => { e.currentTarget.style.background=C.brown; e.currentTarget.style.color="#fff"; }}
          >Start a project →</button>
        </section>

        {/* ── FOOTER ── */}
        <footer style={{
          padding:"22px clamp(28px,6%,96px)",
          borderTop:`1px solid ${C.creamDeep}`,
          display:"flex", alignItems:"center", justifyContent:"space-between",
          flexWrap:"wrap", gap:"12px",
          background:C.cream,
        }}>
          <div style={{ display:"flex", alignItems:"center", gap:"9px" }}>
            <div style={{ width:"26px", height:"26px", borderRadius:"6px", background:C.sage, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
              </svg>
            </div>
            <span style={{ fontFamily:"'Playfair Display',serif", fontWeight:"700", fontSize:"14px", color:C.brown }}>Librario</span>
          </div>
          <p style={{ color:C.textMuted, fontSize:"12px", margin:0, fontFamily:"'DM Sans',sans-serif" }}>
            © {new Date().getFullYear()} Librario Library System. All rights reserved.
          </p>
        </footer>

        <HomeChatbot />
      </div>
    </>
  );
}

export default Home;