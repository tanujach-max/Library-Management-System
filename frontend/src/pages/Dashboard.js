// frontend/src/pages/Dashboard.js
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// ── Theme tokens (sage-dominant palette) ─────────────────────────────
const TERRA   = "#c8614a";   // terracotta (kept for overdue/alerts only)
const SAGE    = "#3d6b61";   // sage green primary (deeper)
const SAGE2   = "#2d5a50";   // sage dark
const SAGE3   = "#1e4a40";   // sage darkest
const SAGE_LT = "#e4f0ec";   // sage light tint
const SAGE_MD = "#c2ddd6";   // sage medium tint
const AMBER   = "#b8823a";   // warm amber (kept for due-soon)
const INK     = "#1e3530";   // primary text — sage-dark ink
const MUTED   = "#4a6b62";   // secondary text — sage muted
const SOFT    = "#7a9e96";   // hint text
const BORDER  = "rgba(61,107,97,0.2)";
const CARD_BG = "#ffffff";

export default function Dashboard() {
  const navigate = useNavigate();
  const token    = localStorage.getItem("token");
  const userObj  = JSON.parse(localStorage.getItem("user") || "{}");
  const role     = (userObj.role || localStorage.getItem("role") || "").toLowerCase();

  const [analytics, setAnalytics] = useState(null);
  const [myBorrows, setMyBorrows] = useState([]);
  const [greeting,  setGreeting]  = useState("");

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening");
  }, []);

  const fetchAnalytics = useCallback(async () => {
    const url = role === "admin"
      ? "http://localhost:5000/api/books/admin-analytics"
      : "http://localhost:5000/api/books/librarian-analytics";
    try {
      const res = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
      setAnalytics(res.data);
    } catch {}
  }, [role, token]);

  const fetchMyBorrows = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/books/my-borrows", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMyBorrows(res.data.filter((b) => b.status === "borrowed"));
    } catch {}
  }, [token]);

  useEffect(() => {
    if (role === "admin" || role === "librarian") fetchAnalytics();
    if (role === "user") fetchMyBorrows();
  }, [role, fetchAnalytics, fetchMyBorrows]);

  /* ── ADMIN / LIBRARIAN ── */
  if (role === "admin" || role === "librarian") {
    return (
      <div style={{ fontFamily:"'DM Sans',sans-serif" }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');`}</style>

        {/* Header — sage-tinted banner */}
        <div style={{
          background:`linear-gradient(135deg, ${SAGE3} 0%, ${SAGE2} 50%, ${SAGE} 100%)`,
          borderRadius:"16px", padding:"28px 32px", marginBottom:"28px",
          position:"relative", overflow:"hidden",
        }}>
          {/* subtle pattern */}
          <svg style={{ position:"absolute", right:0, top:0, opacity:0.07, pointerEvents:"none" }} width="200" height="120" viewBox="0 0 200 120">
            <circle cx="160" cy="20"  r="60" fill="#fff"/>
            <circle cx="200" cy="100" r="40" fill="#fff"/>
          </svg>
          <p style={{ color:"rgba(255,255,255,0.7)", fontSize:"12px", letterSpacing:"2px", textTransform:"uppercase", marginBottom:"8px", fontWeight:"600" }}>
            👋 {greeting}
          </p>
          <h1 style={{ color:"#fff", fontSize:"34px", fontWeight:"900", margin:"0 0 6px", lineHeight:1.2, fontFamily:"'Playfair Display',serif" }}>
            Welcome back,{" "}
            <span style={{ color:"#a8d5c8" }}>{role.charAt(0).toUpperCase() + role.slice(1)}</span>
          </h1>
          <p style={{ color:"rgba(255,255,255,0.65)", fontSize:"15px", margin:0 }}>
            Here's what's happening in your library today.
          </p>
        </div>

        {/* Stats */}
        {analytics && (
          <>
            <SLabel>📊 Overview</SLabel>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))", gap:"14px", marginBottom:"32px" }}>
              <StatCard label="Total Books"    value={analytics.totalBooks}          color={SAGE}   emoji="📚" />
              {role === "admin" && <StatCard label="Total Users" value={analytics.totalUsers} color={SAGE2} emoji="👥" />}
              <StatCard label="Active Borrows" value={analytics.totalBorrowed}       color={AMBER}  emoji="📖" />
              <StatCard label="Overdue"        value={analytics.overdueBooks}        color={TERRA}  emoji="⚠️" />
              {role === "librarian" && <StatCard label="Pending" value={analytics.pendingRequests} color={SAGE} emoji="📬" />}
              <StatCard label="Total Fines"    value={`₹${analytics.totalFine||0}`} color={AMBER}  emoji="💰" />
            </div>
          </>
        )}

        <SLabel>⚡ Quick Actions</SLabel>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:"14px" }}>
          <ActionCard emoji="📚" title="Manage Books"    desc="Add, edit, delete inventory"        onClick={() => navigate("/books")} />
          <ActionCard emoji="📬" title="Borrow Requests" desc="Approve or reject pending requests" onClick={() => navigate("/librarian-borrow-requests")} />
          <ActionCard emoji="📤" title="Issue Book"      desc="Issue a book to a member"           onClick={() => navigate("/librarian-panel")} />
          <ActionCard emoji="📥" title="Return Book"     desc="Process returns and fines"          onClick={() => navigate("/return-book")} />
          <ActionCard emoji="👥" title="Members"         desc="View member borrow history"         onClick={() => navigate("/members")} />
          <ActionCard emoji="⚠️" title="Overdue Report" desc="All overdue books and fines"        onClick={() => navigate("/overdue-report")} />
          <ActionCard emoji="🚨" title="Admin Alerts"   desc="Low stock and damaged reports"      onClick={() => navigate("/admin-alerts")} />
          {role === "admin" && <>
            <ActionCard emoji="➕" title="Create User"   desc="Add librarian or member accounts"   onClick={() => navigate("/create-user")} />
            <ActionCard emoji="🛡️" title="User Control" desc="Manage roles and permissions"       onClick={() => navigate("/users")} />
            <ActionCard emoji="💎" title="Plans"         desc="Manage membership tiers"            onClick={() => navigate("/membership-plans")} />
          </>}
        </div>
      </div>
    );
  }

  /* ── USER DASHBOARD ── */
  const overdueBooks = myBorrows.filter((b) => new Date(b.due_date) < new Date());
  const dueSoonBooks = myBorrows.filter((b) => {
    const d = Math.ceil((new Date(b.due_date) - new Date()) / (1000*60*60*24));
    return d >= 0 && d <= 2;
  });

  return (
    <div style={{ fontFamily:"'DM Sans',sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600;700&display=swap');`}</style>

      {/* Hero banner */}
      <div style={{
        background:`linear-gradient(135deg, ${SAGE3} 0%, ${SAGE2} 40%, ${SAGE} 100%)`,
        borderRadius:"18px", padding:"32px 36px", marginBottom:"24px",
        position:"relative", overflow:"hidden",
      }}>
        <svg style={{ position:"absolute", right:"-30px", top:"-30px", opacity:0.1, pointerEvents:"none" }} width="220" height="220" viewBox="0 0 200 200">
          <path d="M100 185 C35 165 15 100 32 38 C49,-24 155,-2 168,62 C181,126 165,205 100,185Z" fill="#fff"/>
          <path d="M100 185 L103 32" stroke="#fff" strokeWidth="2" fill="none"/>
          <path d="M100 130 Q142 108 158 72" stroke="#fff" strokeWidth="1.5" fill="none"/>
          <path d="M100 100 Q58 78 42 42" stroke="#fff" strokeWidth="1.5" fill="none"/>
        </svg>
        <svg style={{ position:"absolute", left:"30%", bottom:"-50px", opacity:0.07, pointerEvents:"none" }} width="160" height="160" viewBox="0 0 160 160">
          <circle cx="80" cy="80" r="70" stroke="#fff" strokeWidth="1" fill="none" strokeDasharray="5 8"/>
          <circle cx="80" cy="80" r="48" stroke="#fff" strokeWidth="0.6" fill="none"/>
        </svg>

        <p style={{ color:"rgba(255,255,255,0.7)", fontSize:"12px", letterSpacing:"2px", textTransform:"uppercase", marginBottom:"10px", fontWeight:"600" }}>
          👋 {greeting}
        </p>
        <h1 style={{ color:"#fff", fontSize:"30px", fontWeight:"900", margin:"0 0 8px", lineHeight:1.2, fontFamily:"'Playfair Display',serif" }}>
          {userObj.full_name ? `Hello, ${userObj.full_name}!` : "Welcome to Librario! 📚"}
        </h1>
        <p style={{ color:"rgba(255,255,255,0.65)", fontSize:"15px", margin:"0 0 22px", fontWeight:"300" }}>
          Explore books, track your borrows, and manage your reading journey.
        </p>
        <div style={{ display:"flex", gap:"14px", flexWrap:"wrap" }}>
          <MiniStat label="Active Borrows" value={myBorrows.length}    color="#a8d5c8" />
          <MiniStat label="Overdue"        value={overdueBooks.length} color="#f0a090" />
          <MiniStat label="Due Soon"       value={dueSoonBooks.length} color="#f0d090" />
        </div>
      </div>

      {/* Alert banners */}
      {overdueBooks.length > 0 && (
        <div onClick={() => navigate("/my-borrows")} style={{ background:"rgba(200,97,74,0.07)", border:`1px solid rgba(200,97,74,0.25)`, borderLeft:`4px solid ${TERRA}`, borderRadius:"12px", padding:"16px 20px", marginBottom:"14px", display:"flex", alignItems:"center", gap:"14px", cursor:"pointer" }}>
          <span style={{ fontSize:"24px" }}>🚨</span>
          <div style={{ flex:1 }}>
            <p style={{ color:TERRA, fontWeight:"700", fontSize:"15px", margin:"0 0 3px" }}>{overdueBooks.length} book{overdueBooks.length>1?"s":""} overdue!</p>
            <p style={{ color:MUTED, fontSize:"13px", margin:0 }}>{overdueBooks.map(b=>b.title).join(", ")} — fines accumulating. Return immediately.</p>
          </div>
          <span style={{ color:TERRA, fontSize:"20px" }}>→</span>
        </div>
      )}
      {dueSoonBooks.length > 0 && (
        <div onClick={() => navigate("/my-borrows")} style={{ background:"rgba(184,130,58,0.07)", border:`1px solid rgba(184,130,58,0.25)`, borderLeft:`4px solid ${AMBER}`, borderRadius:"12px", padding:"16px 20px", marginBottom:"14px", display:"flex", alignItems:"center", gap:"14px", cursor:"pointer" }}>
          <span style={{ fontSize:"24px" }}>⏰</span>
          <div style={{ flex:1 }}>
            <p style={{ color:AMBER, fontWeight:"700", fontSize:"15px", margin:"0 0 3px" }}>{dueSoonBooks.length} book{dueSoonBooks.length>1?"s":""} due within 2 days!</p>
            <p style={{ color:MUTED, fontSize:"13px", margin:0 }}>{dueSoonBooks.map(b=>b.title).join(", ")} — renew or return soon.</p>
          </div>
          <span style={{ color:AMBER, fontSize:"20px" }}>→</span>
        </div>
      )}

      {/* Currently borrowed */}
      {myBorrows.length > 0 && (
        <>
          <SLabel>📖 Currently Borrowed ({myBorrows.length})</SLabel>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))", gap:"14px", marginBottom:"28px" }}>
            {myBorrows.slice(0,4).map((b) => {
              const isOverdue = new Date(b.due_date) < new Date();
              const daysLeft  = Math.ceil((new Date(b.due_date) - new Date()) / (1000*60*60*24));
              const bc = isOverdue ? TERRA : daysLeft<=2 ? AMBER : SAGE;
              return (
                <div key={b.id} onClick={() => navigate("/my-borrows")}
                  style={{ background:CARD_BG, border:`1px solid ${BORDER}`, borderRadius:"14px", overflow:"hidden", cursor:"pointer", transition:"all 0.18s", borderTop:`3px solid ${bc}`, boxShadow:"0 2px 8px rgba(61,107,97,0.08)" }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform="translateY(-3px)"; e.currentTarget.style.boxShadow="0 8px 24px rgba(61,107,97,0.16)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="0 2px 8px rgba(61,107,97,0.08)"; }}
                >
                  {b.image_url && <img src={b.image_url} alt={b.title} style={{ width:"100%", height:"130px", objectFit:"cover" }} loading="lazy" onError={(e)=>e.target.style.display="none"} />}
                  <div style={{ padding:"14px" }}>
                    <p style={{ color:INK, fontSize:"14px", fontWeight:"600", margin:"0 0 3px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{b.title}</p>
                    <p style={{ color:MUTED, fontSize:"12px", margin:"0 0 10px" }}>{b.author}</p>
                    <p style={{ color:bc, fontSize:"12px", fontWeight:"700", margin:0 }}>
                      {isOverdue ? `⚠️ Overdue — ₹${b.fine||0}` : daysLeft<=2 ? `⏰ Due in ${daysLeft}d` : `📅 ${new Date(b.due_date).toLocaleDateString()}`}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* Quick access */}
      <SLabel>⚡ Quick Access</SLabel>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:"14px", marginBottom:"28px" }}>
        <UserCard emoji="📚" title="Browse Books" desc="Explore our full catalog"   cta="Browse →"  onClick={() => navigate("/books")} />
        <UserCard emoji="📋" title="My Borrows"   desc="Track due dates and fines" cta="View →"    onClick={() => navigate("/my-borrows")} />
        <UserCard emoji="💳" title="Membership"   desc="Upgrade for more benefits" cta="Explore →" onClick={() => navigate("/membership-plans")} />
        <UserCard emoji="👤" title="My Profile"   desc="Edit info and preferences" cta="Open →"    onClick={() => navigate("/profile")} />
      </div>

      {/* Tips */}
      <SLabel>💡 Library Tips</SLabel>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))", gap:"12px" }}>
        {[
          { emoji:"⏰", tip:"Books are due in 14 days. Renew up to 2 times before the due date to avoid fines." },
          { emoji:"💬", tip:"Ask Librario (chat button) anything — borrows, fines, or book recommendations." },
          { emoji:"💎", tip:"Upgrade to Premium for unlimited AI questions and borrow up to 10 books at once." },
          { emoji:"📧", tip:"You get email + in-app alerts 2 days before a book is due." },
        ].map((t,i) => (
          <div key={i} style={{ background:SAGE_LT, border:`1px solid ${BORDER}`, borderRadius:"12px", padding:"16px 18px", display:"flex", gap:"14px", alignItems:"flex-start", boxShadow:"0 1px 4px rgba(61,107,97,0.06)" }}>
            <span style={{ fontSize:"20px", flexShrink:0 }}>{t.emoji}</span>
            <p style={{ color:MUTED, fontSize:"13px", margin:0, lineHeight:"1.65" }}>{t.tip}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────────────

function SLabel({ children }) {
  return (
    <p style={{
      color:SAGE2, fontSize:"11px", letterSpacing:"2px", textTransform:"uppercase",
      margin:"0 0 14px", fontWeight:"700", fontFamily:"'DM Sans',sans-serif",
    }}>
      {children}
    </p>
  );
}

function MiniStat({ label, value, color }) {
  return (
    <div style={{
      background:"rgba(255,255,255,0.15)", border:"1px solid rgba(255,255,255,0.22)",
      borderRadius:"12px", padding:"12px 18px", display:"flex", alignItems:"center", gap:"12px",
      backdropFilter:"blur(6px)",
    }}>
      <div>
        <p style={{ color:"rgba(255,255,255,0.65)", fontSize:"11px", margin:"0 0 2px", fontWeight:"500" }}>{label}</p>
        <p style={{ color, fontSize:"22px", fontWeight:"900", margin:0, lineHeight:1 }}>{value}</p>
      </div>
    </div>
  );
}

function StatCard({ label, value, color, emoji }) {
  return (
    <div
      style={{
        background:CARD_BG, border:`1px solid ${BORDER}`, borderRadius:"14px",
        padding:"22px", borderTop:`3px solid ${color}`,
        transition:"all 0.18s", cursor:"default",
        boxShadow:"0 2px 8px rgba(61,107,97,0.07)",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow=`0 8px 24px rgba(61,107,97,0.14)`; e.currentTarget.style.background=SAGE_LT; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="0 2px 8px rgba(61,107,97,0.07)"; e.currentTarget.style.background=CARD_BG; }}
    >
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <p style={{ color:SOFT, fontSize:"11px", letterSpacing:"1px", textTransform:"uppercase", margin:"0 0 10px", fontWeight:"600" }}>{label}</p>
          <h2 style={{ color, fontSize:"32px", fontWeight:"900", margin:0, lineHeight:1, fontFamily:"'Playfair Display',serif" }}>{value}</h2>
        </div>
        <span style={{ fontSize:"26px", opacity:0.2 }}>{emoji}</span>
      </div>
    </div>
  );
}

function ActionCard({ emoji, title, desc, onClick }) {
  return (
    <div onClick={onClick}
      style={{
        background:CARD_BG, border:`1px solid ${BORDER}`, borderRadius:"14px",
        padding:"20px", cursor:"pointer", transition:"all 0.18s",
        boxShadow:"0 2px 8px rgba(61,107,97,0.07)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background=SAGE_LT;
        e.currentTarget.style.borderColor=`rgba(61,107,97,0.4)`;
        e.currentTarget.style.transform="translateY(-3px)";
        e.currentTarget.style.boxShadow="0 8px 24px rgba(61,107,97,0.16)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background=CARD_BG;
        e.currentTarget.style.borderColor=BORDER;
        e.currentTarget.style.transform="translateY(0)";
        e.currentTarget.style.boxShadow="0 2px 8px rgba(61,107,97,0.07)";
      }}
    >
      <div style={{ display:"flex", alignItems:"center", gap:"12px", marginBottom:"10px" }}>
        <div style={{ width:"38px", height:"38px", borderRadius:"10px", background:SAGE_MD, border:`1px solid ${BORDER}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"18px" }}>{emoji}</div>
        <h3 style={{ color:INK, fontSize:"15px", fontWeight:"700", margin:0 }}>{title}</h3>
      </div>
      <p style={{ color:MUTED, fontSize:"13px", margin:"0 0 14px", lineHeight:"1.5" }}>{desc}</p>
      <span style={{ color:SAGE, fontSize:"13px", fontWeight:"700" }}>Open →</span>
    </div>
  );
}

function UserCard({ emoji, title, desc, cta, onClick }) {
  return (
    <div onClick={onClick}
      style={{
        background:CARD_BG, border:`1px solid ${BORDER}`, borderRadius:"16px",
        padding:"22px", cursor:"pointer", transition:"all 0.2s",
        boxShadow:"0 2px 8px rgba(61,107,97,0.07)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background=SAGE_LT;
        e.currentTarget.style.borderColor=`rgba(61,107,97,0.4)`;
        e.currentTarget.style.transform="translateY(-4px)";
        e.currentTarget.style.boxShadow="0 12px 32px rgba(61,107,97,0.16)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background=CARD_BG;
        e.currentTarget.style.borderColor=BORDER;
        e.currentTarget.style.transform="translateY(0)";
        e.currentTarget.style.boxShadow="0 2px 8px rgba(61,107,97,0.07)";
      }}
    >
      <div style={{ width:"46px", height:"46px", borderRadius:"12px", background:SAGE_MD, border:`1px solid ${BORDER}`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"22px", marginBottom:"14px" }}>{emoji}</div>
      <h3 style={{ color:INK, fontSize:"16px", fontWeight:"700", margin:"0 0 6px" }}>{title}</h3>
      <p style={{ color:MUTED, fontSize:"13px", margin:"0 0 16px", lineHeight:"1.5" }}>{desc}</p>
      <span style={{
        display:"inline-block", padding:"7px 16px",
        background:SAGE_MD, color:SAGE2, borderRadius:"20px",
        fontSize:"13px", fontWeight:"700", border:`1px solid rgba(61,107,97,0.25)`,
      }}>{cta}</span>
    </div>
  );
}