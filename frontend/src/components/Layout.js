// frontend/src/components/Layout.js
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import NotificationBell from "./NotificationBell";
import ChatBot from "./ChatBot";

/* ── SAGE-DOMINANT PALETTE ── */
const C = {
  pageBg:        "#e8f2ee",
  pageBgDark:    "#dceee8",
  sidebarBg:     "#f0f7f4",
  sidebarBorder: "#cce0d8",
  sage:          "#3d6b61",
  sageMid:       "#2d5a50",
  sageDark:      "#1e4a40",
  sageLight:     "#e4f0ec",
  sagePale:      "#c2ddd6",
  sageGlow:      "#a8d5c8",
  coral:         "#c8614a",
  coralPale:     "#f5e8e5",
  amber:         "#b8823a",
  ink:           "#1e3530",
  textMid:       "#3a5a52",
  textMuted:     "#6a9088",
  sand:          "#7a9e96",
  topbarBg:      "rgba(232,242,238,0.97)",
  divider:       "#cce0d8",
};

export default function Layout() {
  const navigate    = useNavigate();
  const location    = useLocation();
  const userObj     = JSON.parse(localStorage.getItem("user") || "{}");
  const role        = (userObj.role || localStorage.getItem("role") || "").toLowerCase();

  const handleLogout = () => { localStorage.clear(); navigate("/"); };

  const roleAccent     = role === "admin" ? C.coral     : role === "librarian" ? C.sage : C.sageMid;
  const roleAccentPale = role === "admin" ? C.coralPale : role === "librarian" ? C.sageLight : "#dceee8";

  const allNavItems = [
    { label: "Dashboard",       icon: "grid",     path: "/dashboard",                 roles: ["admin","librarian","user"] },
    { label: "Books",           icon: "book",      path: "/books",                     roles: ["admin","librarian","user"] },
    { label: "My Borrows",      icon: "bookmark",  path: "/my-borrows",                roles: ["user"] },
    { label: "Membership",      icon: "card",      path: "/membership-plans",          roles: ["user"] },
    { label: "Notifications",   icon: "bell",      path: "/notifications",             roles: ["admin","librarian","user"] },
    { label: "My Profile",      icon: "user",      path: "/profile",                   roles: ["admin","librarian","user"] },
    { label: "Borrow Requests", icon: "inbox",     path: "/librarian-borrow-requests", roles: ["admin","librarian"] },
    { label: "Issue Book",      icon: "send",      path: "/librarian-panel",           roles: ["admin","librarian"] },
    { label: "Return Book",     icon: "return",    path: "/return-book",               roles: ["admin","librarian"] },
    { label: "Members",         icon: "users",     path: "/members",                   roles: ["admin","librarian"] },
    { label: "Plans",           icon: "gem",       path: "/membership-plans",          roles: ["admin","librarian"] },
    { label: "Overdue Report",  icon: "alert",     path: "/overdue-report",            roles: ["admin","librarian"] },
    { label: "Admin Alerts",    icon: "flag",      path: "/admin-alerts",              roles: ["admin","librarian"] },
    { label: "Reports",         icon: "chart",     path: "/reports",                   roles: ["admin","librarian"] },
    { label: "Create User",     icon: "plus",      path: "/create-user",               roles: ["admin"] },
    { label: "Users",           icon: "shield",    path: "/users",                     roles: ["admin"] },
  ];

  const icons = {
    grid:     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
    book:     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
    bookmark: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>,
    card:     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>,
    bell:     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
    user:     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    inbox:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>,
    send:     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
    return:   <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4"/></svg>,
    users:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
    gem:      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 22 9 18 22 6 22 2 9 12 2"/></svg>,
    alert:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
    flag:     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>,
    chart:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></svg>,
    plus:     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    shield:   <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
    logout:   <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  };

  const navItems    = allNavItems.filter((i) => i.roles.includes(role));
  const currentPath = location.pathname;

  const groupLabels =
    role === "user"
      ? [
          { title: "Library",  items: ["Dashboard","Books","My Borrows","Membership"] },
          { title: "Account",  items: ["Notifications","My Profile"] },
        ]
      : role === "librarian"
      ? [
          { title: "Overview",   items: ["Dashboard","Books"] },
          { title: "Operations", items: ["Borrow Requests","Issue Book","Return Book","Members","Plans","Overdue Report","Admin Alerts"] },
          { title: "Account",    items: ["Notifications","My Profile"] },
          { title: "Analytics",  items: ["Reports"] },
        ]
      : [
          { title: "Overview",       items: ["Dashboard","Books"] },
          { title: "Operations",     items: ["Borrow Requests","Issue Book","Return Book","Members","Plans","Overdue Report","Admin Alerts"] },
          { title: "Account",        items: ["Notifications","My Profile"] },
          { title: "Analytics",      items: ["Reports"] },
          { title: "Administration", items: ["Create User","Users"] },
        ];

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:C.pageBgDark, fontFamily:"'DM Sans','Segoe UI',sans-serif" }}>

      {/* ══════════ SIDEBAR ══════════ */}
      <aside style={{ width:"252px", flexShrink:0, background:C.sidebarBg, borderRight:`1px solid ${C.sidebarBorder}`, display:"flex", flexDirection:"column", position:"sticky", top:0, height:"100vh", overflowY:"auto", boxShadow:"2px 0 16px rgba(30,74,64,0.08)" }}>

        {/* Logo */}
        <div style={{ padding:"22px 20px 18px", borderBottom:`1px solid ${C.sidebarBorder}`, display:"flex", alignItems:"center", gap:"11px" }}>
          <div style={{ width:"38px", height:"38px", borderRadius:"10px", background:`linear-gradient(135deg, ${C.sageDark}, ${C.sage})`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, boxShadow:`0 3px 12px rgba(61,107,97,0.35)` }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
            </svg>
          </div>
          <div>
            <p style={{ fontFamily:"'Playfair Display',Georgia,serif", color:C.ink, fontWeight:"800", margin:0, fontSize:"17px", letterSpacing:"0.3px" }}>Librario</p>
            <p style={{ color:C.textMuted, margin:0, fontSize:"9px", letterSpacing:"2px", textTransform:"uppercase", fontWeight:"600" }}>Library System</p>
          </div>
        </div>

        {/* User card */}
        <div
          onClick={() => navigate("/profile")}
          style={{ margin:"12px 12px 4px", padding:"11px 13px", borderRadius:"12px", background:roleAccentPale, border:`1px solid ${roleAccent}30`, cursor:"pointer", display:"flex", alignItems:"center", gap:"11px", transition:"all 0.15s" }}
          onMouseEnter={(e) => { e.currentTarget.style.borderColor=`${roleAccent}55`; e.currentTarget.style.boxShadow=`0 3px 12px ${roleAccent}20`; }}
          onMouseLeave={(e) => { e.currentTarget.style.borderColor=`${roleAccent}30`; e.currentTarget.style.boxShadow="none"; }}
        >
          <div style={{ width:"34px", height:"34px", borderRadius:"50%", background:`linear-gradient(135deg, ${roleAccent}, ${roleAccent}cc)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"13px", fontWeight:"700", color:"#fff", flexShrink:0, overflow:"hidden", border:"2px solid rgba(255,255,255,0.6)", boxShadow:`0 2px 8px ${roleAccent}35` }}>
            {userObj.avatar_url
              ? <img src={userObj.avatar_url} alt="av" style={{ width:"100%", height:"100%", objectFit:"cover" }} />
              : (userObj.full_name || userObj.email || role).charAt(0).toUpperCase()
            }
          </div>
          <div style={{ overflow:"hidden", flex:1 }}>
            <p style={{ color:C.ink, fontSize:"12.5px", fontWeight:"600", margin:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
              {userObj.full_name || userObj.email || "User"}
            </p>
            <p style={{ color:roleAccent, fontSize:"10px", margin:0, textTransform:"uppercase", letterSpacing:"1.2px", fontWeight:"700", marginTop:"1px" }}>{role}</p>
          </div>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={`${roleAccent}90`} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        </div>

        {/* Nav groups */}
        <nav style={{ flex:1, padding:"6px 10px 10px", overflowY:"auto" }}>
          {groupLabels.map((group) => (
            <div key={group.title}>
              <p style={{ color:C.sand, fontSize:"9px", letterSpacing:"2px", textTransform:"uppercase", padding:"12px 10px 5px", margin:0, fontWeight:"700" }}>{group.title}</p>
              {navItems
                .filter((item) => group.items.includes(item.label))
                .map((item) => {
                  const active = currentPath === item.path;
                  return (
                    <div
                      key={item.label}
                      onClick={() => navigate(item.path)}
                      style={{ display:"flex", alignItems:"center", gap:"10px", padding:"9px 12px", marginBottom:"1px", cursor:"pointer", borderRadius:"9px", background: active ? roleAccentPale : "transparent", color: active ? roleAccent : C.textMuted, fontSize:"13.5px", fontWeight: active ? "600" : "400", borderLeft: active ? `2.5px solid ${roleAccent}` : "2.5px solid transparent", transition:"all 0.15s" }}
                      onMouseEnter={(e) => { if (!active) { e.currentTarget.style.background=C.sageLight; e.currentTarget.style.color=C.sageMid; }}}
                      onMouseLeave={(e) => { if (!active) { e.currentTarget.style.background="transparent"; e.currentTarget.style.color=C.textMuted; }}}
                    >
                      <span style={{ display:"flex", alignItems:"center", flexShrink:0, opacity: active ? 1 : 0.55 }}>{icons[item.icon]}</span>
                      <span>{item.label}</span>
                    </div>
                  );
                })}
            </div>
          ))}
        </nav>

        {/* Sign out */}
        <div style={{ padding:"8px 10px 16px", borderTop:`1px solid ${C.sidebarBorder}` }}>
          <div
            onClick={handleLogout}
            style={{ display:"flex", alignItems:"center", gap:"10px", padding:"9px 12px", cursor:"pointer", borderRadius:"9px", color:C.coral, fontSize:"13.5px", fontWeight:"500", transition:"all 0.15s" }}
            onMouseEnter={(e) => { e.currentTarget.style.background=C.coralPale; e.currentTarget.style.color="#a84030"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background="transparent"; e.currentTarget.style.color=C.coral; }}
          >
            <span style={{ display:"flex", alignItems:"center" }}>{icons.logout}</span>
            <span>Sign out</span>
          </div>
        </div>
      </aside>

      {/* ══════════ MAIN ══════════ */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", minHeight:"100vh", overflow:"hidden" }}>

        {/* Topbar */}
        <header style={{ height:"62px", background:C.topbarBg, borderBottom:`1px solid ${C.sidebarBorder}`, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 36px", flexShrink:0, backdropFilter:"blur(12px)", position:"sticky", top:0, zIndex:10, boxShadow:"0 1px 8px rgba(30,74,64,0.07)" }}>
          <p style={{ color:C.textMuted, fontSize:"12.5px", margin:0, fontWeight:"500", letterSpacing:"0.2px" }}>
            {new Date().toLocaleDateString("en-IN", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}
          </p>
          <div style={{ display:"flex", alignItems:"center", gap:"16px" }}>
            <NotificationBell />
            <div style={{ width:"1px", height:"20px", background:C.sidebarBorder }} />
            <div
              onClick={() => navigate("/profile")}
              style={{ display:"flex", alignItems:"center", gap:"9px", cursor:"pointer", padding:"5px 10px", borderRadius:"9px", transition:"all 0.15s", border:"1px solid transparent" }}
              onMouseEnter={(e) => { e.currentTarget.style.background=C.sageLight; e.currentTarget.style.borderColor=C.sidebarBorder; }}
              onMouseLeave={(e) => { e.currentTarget.style.background="transparent"; e.currentTarget.style.borderColor="transparent"; }}
            >
              <div style={{ width:"28px", height:"28px", borderRadius:"50%", background:`linear-gradient(135deg, ${roleAccent}, ${roleAccent}cc)`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"12px", fontWeight:"700", color:"#fff", overflow:"hidden", border:"2px solid rgba(255,255,255,0.6)", boxShadow:`0 2px 8px ${roleAccent}30` }}>
                {userObj.avatar_url
                  ? <img src={userObj.avatar_url} alt="av" style={{ width:"100%", height:"100%", objectFit:"cover" }} />
                  : (userObj.full_name || userObj.email || role).charAt(0).toUpperCase()
                }
              </div>
              <span style={{ color:C.textMid, fontSize:"13px", maxWidth:"150px", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                {userObj.full_name || userObj.email || role}
              </span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main style={{ flex:1, overflowY:"auto", padding:"32px 36px", background:C.pageBgDark, backgroundImage:`radial-gradient(ellipse at 5% 5%, ${C.sagePale}60 0%, transparent 50%), radial-gradient(ellipse at 95% 95%, ${C.sageLight}80 0%, transparent 50%)` }}>
          <Outlet />
        </main>
      </div>

      <ChatBot />
    </div>
  );
}