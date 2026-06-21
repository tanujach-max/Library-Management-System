// frontend/src/pages/Users.js
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Users() {
  const token    = localStorage.getItem("token");
  const navigate = useNavigate();

  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch]   = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleBlock = async (userId) => {
    try {
      await axios.patch(`http://localhost:5000/api/users/block/${userId}`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchUsers();
    } catch (err) { alert(err.response?.data?.message || "Failed"); }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await axios.put(`http://localhost:5000/api/users/${userId}`, { role: newRole }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchUsers();
    } catch (err) { alert("Role update failed"); }
  };

  const handleDelete = async (userId, email) => {
    if (!window.confirm(`Delete user ${email}? This cannot be undone.`)) return;
    try {
      await axios.delete(`http://localhost:5000/api/users/${userId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchUsers();
    } catch (err) { alert("Delete failed"); }
  };

  const roleMeta = {
    admin:     { color: "#c0392b", bg: "#fee2e2", border: "#fca5a5" },
    librarian: { color: "#2563eb", bg: "#dbeafe", border: "#93c5fd" },
    user:      { color: "#059669", bg: "#d1fae5", border: "#6ee7b7" },
  };

  const filtered = users.filter((u) =>
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return (
    <p style={{ color: "#94a3b8", fontFamily: "'Outfit', sans-serif", padding: "40px" }}>
      Loading users…
    </p>
  );

  return (
    <div style={{ fontFamily: "'Outfit', 'Segoe UI', sans-serif" }}>

      {/* ── PAGE HEADER ── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "14px", marginBottom: "24px" }}>
        <div>
          <h1 style={titleStyle}>User Control</h1>
          <p style={{ color: "#64748b", fontSize: "13px", margin: "4px 0 0" }}>
            Manage roles, access and accounts
            <span style={{ marginLeft: "10px", padding: "2px 10px", borderRadius: "20px", background: "#fde8e8", color: "#c0392b", border: "1px solid #fca5a5", fontSize: "12px", fontWeight: "600" }}>
              {users.length} users
            </span>
          </p>
        </div>
        <button
          onClick={() => navigate("/create-user")}
          style={{
            padding: "10px 22px",
            background: "linear-gradient(135deg, #c0392b, #922b21)",
            border: "none", borderRadius: "9px",
            color: "#fff", fontWeight: "700", fontSize: "13px",
            cursor: "pointer", fontFamily: "inherit",
            boxShadow: "0 3px 14px rgba(192,57,43,0.25)",
            transition: "all 0.2s",
          }}
          onMouseEnter={(e) => e.currentTarget.style.boxShadow = "0 6px 22px rgba(192,57,43,0.4)"}
          onMouseLeave={(e) => e.currentTarget.style.boxShadow = "0 3px 14px rgba(192,57,43,0.25)"}
        >
          ➕ Create User
        </button>
      </div>

      {/* ── SEARCH ── */}
      <div style={{ position: "relative", marginBottom: "20px", maxWidth: "360px" }}>
        <svg style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", width: "15px", height: "15px", color: "#94a3b8", pointerEvents: "none" }}
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <input
          placeholder="Search by email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: "100%", padding: "10px 14px 10px 38px",
            background: "#ffffff", border: "1px solid #e2e8f0",
            borderRadius: "9px", color: "#1e293b", fontSize: "13px",
            outline: "none", boxSizing: "border-box", fontFamily: "inherit",
            transition: "border-color 0.15s",
          }}
          onFocus={(e) => e.target.style.borderColor = "#fca5a5"}
          onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
        />
      </div>

      {/* ── TABLE ── */}
      <div style={{
        background: "#ffffff", border: "1px solid #fde8e8",
        borderRadius: "14px", overflow: "hidden",
        boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
      }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#fff5f5", borderBottom: "1px solid #fde8e8" }}>
                {["#", "Email", "Role", "Status", "Actions"].map((h) => (
                  <th key={h} style={{
                    padding: "13px 16px", textAlign: "left",
                    color: "#c0392b", fontSize: "11px",
                    fontWeight: "700", letterSpacing: "1.5px", textTransform: "uppercase",
                    fontFamily: "inherit",
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((u, i) => {
                const rm = roleMeta[u.role] || roleMeta.user;
                return (
                  <tr
                    key={u.id}
                    style={{ borderBottom: "1px solid #fde8e8", background: i % 2 === 0 ? "#ffffff" : "#fffbfb", transition: "background 0.15s" }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "#fff5f5"}
                    onMouseLeave={(e) => e.currentTarget.style.background = i % 2 === 0 ? "#ffffff" : "#fffbfb"}
                  >
                    {/* # */}
                    <td style={td}>
                      <span style={{ color: "#94a3b8", fontWeight: "600", fontSize: "12px" }}>{i + 1}</span>
                    </td>

                    {/* Email */}
                    <td style={td}>
                      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                        <div style={{
                          width: "30px", height: "30px", borderRadius: "50%", flexShrink: 0,
                          background: `linear-gradient(135deg, ${rm.color}, ${rm.color}99)`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          color: "#fff", fontWeight: "700", fontSize: "12px",
                        }}>
                          {u.email.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ color: "#1e293b", fontWeight: "500", fontSize: "13px" }}>{u.email}</span>
                      </div>
                    </td>

                    {/* Role */}
                    <td style={td}>
                      {u.role === "admin" ? (
                        <span style={{
                          padding: "3px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "700",
                          background: rm.bg, color: rm.color, border: `1px solid ${rm.border}`,
                          textTransform: "capitalize",
                        }}>
                          Admin
                        </span>
                      ) : (
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          style={{
                            padding: "5px 10px",
                            background: rm.bg, border: `1px solid ${rm.border}`,
                            borderRadius: "8px", color: rm.color,
                            fontSize: "12px", fontWeight: "700",
                            cursor: "pointer", outline: "none", fontFamily: "inherit",
                          }}
                        >
                          <option value="user">User</option>
                          <option value="librarian">Librarian</option>
                          <option value="admin">Admin</option>
                        </select>
                      )}
                    </td>

                    {/* Status */}
                    <td style={td}>
                      <span style={{
                        padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "700",
                        background: u.isActive ? "#d1fae5" : "#fee2e2",
                        color:      u.isActive ? "#065f46" : "#dc2626",
                        border:     `1px solid ${u.isActive ? "#6ee7b7" : "#fca5a5"}`,
                      }}>
                        {u.isActive ? "Active" : "Blocked"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td style={td}>
                      {u.role !== "admin" ? (
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                          <button
                            onClick={() => handleBlock(u.id, u.isActive)}
                            style={{
                              padding: "5px 12px",
                              background: u.isActive ? "#fee2e2" : "#d1fae5",
                              border: `1px solid ${u.isActive ? "#fca5a5" : "#6ee7b7"}`,
                              borderRadius: "7px",
                              color: u.isActive ? "#dc2626" : "#065f46",
                              cursor: "pointer", fontSize: "12px", fontWeight: "600",
                              fontFamily: "inherit", transition: "all 0.15s",
                            }}
                          >
                            {u.isActive ? "Block" : "Unblock"}
                          </button>
                          <button
                            onClick={() => handleDelete(u.id, u.email)}
                            style={{
                              padding: "5px 12px", background: "#fee2e2",
                              border: "1px solid #fca5a5", borderRadius: "7px",
                              color: "#dc2626", cursor: "pointer",
                              fontSize: "12px", fontWeight: "600",
                              fontFamily: "inherit", transition: "all 0.15s",
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = "#fca5a5"; e.currentTarget.style.color = "#fff"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = "#fee2e2"; e.currentTarget.style.color = "#dc2626"; }}
                          >
                            Delete
                          </button>
                        </div>
                      ) : (
                        <span style={{ color: "#94a3b8", fontSize: "12px" }}>—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div style={{ padding: "48px", textAlign: "center" }}>
            <p style={{ fontSize: "32px", margin: "0 0 10px" }}>👤</p>
            <p style={{ color: "#475569", fontWeight: "600", margin: "0 0 4px" }}>No users found</p>
            <p style={{ color: "#94a3b8", fontSize: "13px", margin: 0 }}>Try adjusting your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── STYLES ── */
const titleStyle = {
  fontFamily: "'Syne', Georgia, sans-serif",
  fontSize: "26px", fontWeight: "800",
  color: "#1e293b", margin: 0, letterSpacing: "-0.3px",
};

const td = {
  padding: "12px 16px", fontSize: "13px",
  color: "#475569", verticalAlign: "middle",
};