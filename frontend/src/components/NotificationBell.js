// frontend/src/components/NotificationBell.js
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

function NotificationBell() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const [count, setCount] = useState(0);

  const fetchCount = useCallback(async () => {
    if (!token) return;
    try {
      const res = await axios.get("http://localhost:5000/api/notifications/unread-count", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCount(res.data.count || 0);
    } catch {}
  }, [token]);

  useEffect(() => {
    fetchCount();
    // Poll every 30 seconds
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, [fetchCount]);

  return (
    <div
      onClick={() => navigate("/notifications")}
      style={{ position: "relative", cursor: "pointer", padding: "6px 10px", display: "flex", alignItems: "center" }}
      title={count > 0 ? `${count} unread notifications` : "Notifications"}
    >
      <span style={{ fontSize: "20px" }}>🔔</span>
      {count > 0 && (
        <span style={{
          position: "absolute", top: "2px", right: "2px",
          background: "#dc3545", color: "#fff",
          borderRadius: "50%", fontSize: "10px",
          padding: "1px 5px", fontWeight: "bold",
          minWidth: "16px", textAlign: "center",
          lineHeight: "14px",
        }}>
          {count > 9 ? "9+" : count}
        </span>
      )}
    </div>
  );
}

export default NotificationBell;