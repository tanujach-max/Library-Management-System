// frontend/src/pages/NotificationsPage.js
import { useEffect, useState, useCallback } from "react";
import axios from "axios";

const TYPE_META = {
  due_soon:  { icon: "⏰", color: "#f59e0b", bg: "#fef3c7", border: "#fcd34d", label: "Due Soon" },
  overdue:   { icon: "🚨", color: "#dc2626", bg: "#fee2e2", border: "#fca5a5", label: "Overdue" },
  renewal:   { icon: "✅", color: "#059669", bg: "#d1fae5", border: "#6ee7b7", label: "Renewal" },
  low_stock: { icon: "📦", color: "#2563eb", bg: "#dbeafe", border: "#93c5fd", label: "Low Stock" },
  damaged:   { icon: "🔧", color: "#7c3aed", bg: "#ede9fe", border: "#c4b5fd", label: "Damaged" },
  general:   { icon: "🔔", color: "#475569", bg: "#f1f5f9", border: "#cbd5e1", label: "Notice" },
};

function NotificationsPage() {
  const token = localStorage.getItem("token");
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [filter, setFilter]               = useState("all");

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/notifications/my", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const markRead = async (id) => {
    try {
      await axios.patch(`http://localhost:5000/api/notifications/read/${id}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n))
      );
    } catch (err) { console.error(err); }
  };

  const markAllRead = async () => {
    try {
      await axios.patch("http://localhost:5000/api/notifications/read-all", {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: 1 })));
    } catch (err) { console.error(err); }
  };

  const deleteNotif = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/notifications/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err) { console.error(err); }
  };

  const filtered = notifications.filter((n) => {
    if (filter === "unread") return n.is_read === 0;
    if (filter === "read")   return n.is_read === 1;
    return true;
  });

  const unreadCount = notifications.filter((n) => n.is_read === 0).length;

  return (
    <div style={{ fontFamily: "'Outfit', 'Segoe UI', sans-serif" }}>

      {/* ── PAGE HEADER ── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "24px" }}>
        <div>
          <h1 style={titleStyle}>
            Notifications
            {unreadCount > 0 && (
              <span style={unreadBadge}>{unreadCount}</span>
            )}
          </h1>
          <p style={{ color: "#64748b", fontSize: "13px", margin: "4px 0 0" }}>
            Stay on top of your library activity
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            style={markAllBtn}
            onMouseEnter={(e) => { e.currentTarget.style.background = "#1a4d3a"; e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#1a4d3a"; }}
          >
            ✓ Mark all as read
          </button>
        )}
      </div>

      {/* ── FILTER TABS ── */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "22px", flexWrap: "wrap" }}>
        {[
          { key: "all",    label: `All (${notifications.length})` },
          { key: "unread", label: `Unread (${unreadCount})` },
          { key: "read",   label: "Read" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              padding: "7px 20px", border: "none", borderRadius: "20px",
              cursor: "pointer", fontSize: "13px", fontFamily: "inherit",
              fontWeight: filter === f.key ? "700" : "500",
              background: filter === f.key ? "#1a4d3a" : "#ffffff",
              color:      filter === f.key ? "#ffffff" : "#64748b",
              border:     filter === f.key ? "1px solid #1a4d3a" : "1px solid #e2e8f0",
              transition: "all 0.15s",
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* ── CONTENT ── */}
      {loading ? (
        <div style={emptyBox}>
          <p style={{ color: "#64748b", fontSize: "14px", margin: 0 }}>Loading notifications…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div style={emptyBox}>
          <div style={{ fontSize: "40px", marginBottom: "12px" }}>🔔</div>
          <p style={{ color: "#475569", fontWeight: "600", margin: "0 0 4px" }}>No notifications here</p>
          <p style={{ color: "#94a3b8", fontSize: "13px", margin: 0 }}>You're all caught up!</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {filtered.map((n) => {
            const meta = TYPE_META[n.type] || TYPE_META.general;
            return (
              <div
                key={n.id}
                style={{
                  ...notifCard,
                  borderLeft: `4px solid ${meta.color}`,
                  background: n.is_read ? "#ffffff" : "#f0fdf4",
                  opacity: n.is_read ? 0.85 : 1,
                }}
              >
                {/* Icon bubble */}
                <div style={{
                  width: "42px", height: "42px", borderRadius: "50%", flexShrink: 0,
                  background: meta.bg, border: `1px solid ${meta.border}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "18px",
                }}>
                  {meta.icon}
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "5px", flexWrap: "wrap" }}>
                    <span style={{ color: "#1e293b", fontWeight: "700", fontSize: "14px", fontFamily: "'Syne', sans-serif" }}>
                      {n.title}
                    </span>
                    <span style={{
                      padding: "2px 9px", borderRadius: "20px", fontSize: "10px", fontWeight: "700",
                      background: meta.bg, color: meta.color, border: `1px solid ${meta.border}`,
                      letterSpacing: "0.3px",
                    }}>
                      {meta.label}
                    </span>
                    {n.is_read === 0 && (
                      <span style={{
                        background: "#1a4d3a", color: "#ffffff",
                        fontSize: "9px", padding: "2px 8px",
                        borderRadius: "20px", fontWeight: "700", letterSpacing: "0.5px",
                      }}>
                        NEW
                      </span>
                    )}
                  </div>
                  <p style={{ color: "#475569", fontSize: "13px", margin: "0 0 6px", lineHeight: "1.5" }}>
                    {n.message}
                  </p>
                  <p style={{ color: "#94a3b8", fontSize: "11px", margin: 0, letterSpacing: "0.2px" }}>
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: "6px", flexShrink: 0, alignItems: "center" }}>
                  {n.is_read === 0 && (
                    <button
                      onClick={() => markRead(n.id)}
                      style={readBtn}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#d1fae5"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                    >
                      ✓ Read
                    </button>
                  )}
                  <button
                    onClick={() => deleteNotif(n.id)}
                    style={deleteBtn}
                    onMouseEnter={(e) => { e.currentTarget.style.background = "#fee2e2"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ── STYLES ── */
const titleStyle = {
  fontFamily: "'Syne', Georgia, sans-serif",
  fontSize: "26px", fontWeight: "800",
  color: "#1a4d3a", margin: 0,
  display: "flex", alignItems: "center", gap: "12px",
};

const unreadBadge = {
  background: "#dc2626", color: "#fff",
  borderRadius: "20px", fontSize: "11px",
  padding: "2px 9px", fontWeight: "700",
  fontFamily: "'Outfit', sans-serif",
};

const markAllBtn = {
  padding: "8px 18px", background: "transparent",
  border: "1px solid #1a4d3a", borderRadius: "8px",
  color: "#1a4d3a", cursor: "pointer", fontSize: "13px",
  fontWeight: "600", fontFamily: "'Outfit', sans-serif",
  transition: "all 0.15s", whiteSpace: "nowrap",
};

const emptyBox = {
  background: "#ffffff", border: "1px solid #d1fae5",
  borderRadius: "14px", padding: "60px 40px",
  textAlign: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
};

const notifCard = {
  padding: "14px 18px", borderRadius: "12px",
  display: "flex", alignItems: "flex-start", gap: "14px",
  flexWrap: "wrap", border: "1px solid #e2e8f0",
  boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
  transition: "box-shadow 0.15s",
};

const readBtn = {
  padding: "5px 12px", background: "transparent",
  border: "1px solid #6ee7b7", borderRadius: "7px",
  color: "#059669", cursor: "pointer", fontSize: "12px",
  fontWeight: "600", fontFamily: "'Outfit', sans-serif",
  whiteSpace: "nowrap", transition: "background 0.15s",
};

const deleteBtn = {
  padding: "5px 10px", background: "transparent",
  border: "1px solid #fca5a5", borderRadius: "7px",
  color: "#dc2626", cursor: "pointer", fontSize: "13px",
  fontFamily: "'Outfit', sans-serif",
  transition: "background 0.15s",
};

export default NotificationsPage;