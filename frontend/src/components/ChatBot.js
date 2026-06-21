// frontend/src/components/ChatBot.js
import { useState, useRef, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const roleConfig = {
  admin: {
    name: "Librario (Admin)",
    color: "#dc3545",
    icon: "🤖",
    placeholder: "Ask about users, books, reports, settings...",
    greeting: "Hello Admin! I can help you manage users, books, view reports, configure settings, and more. What do you need?",
  },
  librarian: {
    name: "Librario (Librarian)",
    color: "#4A90E2",
    icon: "🤖",
    placeholder: "Ask about borrow requests, returns, members...",
    greeting: "Hi! I am here to help with borrow requests, returns, member management, and daily operations. How can I assist?",
  },
  user: {
    name: "Librario",
    color: "#f5c518",
    icon: "🤖",
    placeholder: "Ask about books, your borrows, membership...",
    greeting: "Hello! I can help you find books, check your borrow status, understand fines, and learn about membership plans. What would you like to know?",
  },
};

const quickQuestions = {
  admin: [
    "How many overdue books are there?",
    "How do I change fine settings?",
    "How to assign membership to a user?",
    "What are the current system stats?",
  ],
  librarian: [
    "How do I approve a borrow request?",
    "How is overdue fine calculated?",
    "How to change a due date?",
    "How to issue a book directly?",
  ],
  user: [
    "How do I borrow a book?",
    "What are the membership plans?",
    "How to renew my book?",
    "How is the overdue fine calculated?",
  ],
};

const planColors = { none: "#888", basic: "#4A90E2", medium: "#F5A623", premium: "#9B59B6" };

export default function ChatBot() {
  const token = localStorage.getItem("token");
  const userObj = JSON.parse(localStorage.getItem("user") || "{}");
  const role = (userObj.role || localStorage.getItem("role") || "user").toLowerCase();
  const config = roleConfig[role] || roleConfig.user;
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: config.greeting },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showQuick, setShowQuick] = useState(true);
  const [limitInfo, setLimitInfo] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Fetch limit info for users
  const fetchLimit = useCallback(async () => {
    if (role !== "user" || !token) return;
    try {
      const res = await axios.get("http://localhost:5000/api/chat/limit", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setLimitInfo(res.data);
    } catch {}
  }, [role, token]);

  useEffect(() => { fetchLimit(); }, [fetchLimit]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  const sendMessage = useCallback(async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;

    setInput("");
    setShowQuick(false);
    setMessages((prev) => [...prev, { role: "user", content: msg }]);
    setLoading(true);

    try {
      const history = messages.slice(1).slice(-10).map((m) => ({
        role: m.role, content: m.content,
      }));

      const res = await axios.post(
        "http://localhost:5000/api/chat",
        { message: msg, history },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessages((prev) => [...prev, { role: "assistant", content: res.data.reply }]);

      // Refresh limit after each message for users
      if (role === "user") fetchLimit();

    } catch (err) {
      const errData = err.response?.data;

      // Limit reached
      if (err.response?.status === 429) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: errData?.upgrade_message || "Daily limit reached.",
            isLimitError: true,
          },
        ]);
        fetchLimit();
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Sorry, I am having trouble connecting. Please try again.", error: true },
        ]);
      }
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages, token, role, fetchLimit]);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const clearChat = () => {
    setMessages([{ role: "assistant", content: config.greeting }]);
    setShowQuick(true);
  };

  // Is limit reached for user?
  const isLimitReached = role === "user" && limitInfo &&
    limitInfo.remaining === 0 && limitInfo.limit !== -1;

  const limitPercent = limitInfo && limitInfo.limit > 0
    ? Math.min((limitInfo.used / limitInfo.limit) * 100, 100)
    : 0;

  if (!token) return null;

  return (
    <>
      {/* ── FLOATING BUTTON ── */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          position: "fixed", bottom: "24px", right: "24px",
          width: "56px", height: "56px", borderRadius: "50%",
          background: isLimitReached ? "#555" : config.color,
          border: "none", cursor: "pointer", fontSize: "24px",
          zIndex: 999, boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
          transition: "transform 0.2s",
          transform: open ? "scale(0.9)" : "scale(1)",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}
        title={isLimitReached ? "Daily limit reached — upgrade your plan" : "Librario - Your Library Assistant"}
      >
        {open ? "✕" : config.icon}
      </button>

      {/* ── CHAT WINDOW ── */}
      {open && (
        <div style={{
          position: "fixed", bottom: "90px", right: "24px",
          width: "360px", height: "540px",
          background: "#1a1a1a", borderRadius: "16px",
          boxShadow: "0 8px 40px rgba(0,0,0,0.6)",
          display: "flex", flexDirection: "column",
          zIndex: 998, border: `1px solid ${config.color}40`,
          overflow: "hidden",
        }}>

          {/* Header */}
          <div style={{ background: "#111", padding: "12px 16px", borderBottom: `2px solid ${config.color}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: "34px", height: "34px", borderRadius: "50%", background: config.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>
                🤖
              </div>
              <div>
                <p style={{ color: "#fff", fontWeight: "bold", margin: 0, fontSize: "13px" }}>{config.name}</p>
                <p style={{ color: "#28a745", margin: 0, fontSize: "10px" }}>● Online</p>
              </div>
            </div>
            <button onClick={clearChat} style={{ background: "none", border: "none", color: "#666", cursor: "pointer", fontSize: "12px" }}>
              🗑️
            </button>
          </div>

          {/* ── LIMIT BAR (users only) ── */}
          {role === "user" && limitInfo && limitInfo.limit !== -1 && (
            <div style={{ padding: "8px 14px", background: "#111", borderBottom: "1px solid #222" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "5px" }}>
                <span style={{ fontSize: "11px", color: "#888" }}>
                  Daily questions · <span style={{ color: planColors[limitInfo.plan] || "#888", textTransform: "capitalize", fontWeight: "bold" }}>
                    {limitInfo.plan === "none" ? "No Plan" : limitInfo.plan}
                  </span>
                </span>
                <span style={{ fontSize: "11px", fontWeight: "bold", color: isLimitReached ? "#dc3545" : "#ccc" }}>
                  {limitInfo.used}/{limitInfo.limit}
                </span>
              </div>
              <div style={{ background: "#2a2a2a", borderRadius: "4px", height: "5px", overflow: "hidden" }}>
                <div style={{
                  height: "100%", borderRadius: "4px",
                  width: `${limitPercent}%`,
                  background: limitPercent >= 100 ? "#dc3545" : limitPercent >= 75 ? "#F5A623" : "#28a745",
                  transition: "width 0.3s",
                }} />
              </div>
              {isLimitReached && (
                <button
                  onClick={() => { setOpen(false); navigate("/membership-plans"); }}
                  style={{ marginTop: "6px", width: "100%", padding: "5px", background: "rgba(245,197,24,0.1)", border: "1px solid #f5c518", borderRadius: "5px", color: "#f5c518", cursor: "pointer", fontSize: "11px", fontWeight: "bold" }}
                >
                  Upgrade Plan for More Questions →
                </button>
              )}
            </div>
          )}

          {/* Messages */}
          <div style={{ flex: 1, overflowY: "auto", padding: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                <div style={{
                  maxWidth: "85%", padding: "10px 13px",
                  borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                  background: msg.role === "user" ? config.color
                    : msg.isLimitError ? "#1a0a00"
                    : msg.error ? "#2b0d0d" : "#252525",
                  color: msg.role === "user" ? (role === "user" ? "#000" : "#fff")
                    : msg.isLimitError ? "#F5A623" : "#ccc",
                  fontSize: "13px", lineHeight: "1.5",
                  whiteSpace: "pre-wrap", wordBreak: "break-word",
                  border: msg.isLimitError ? "1px solid #F5A62340" : "none",
                }}>
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div style={{ display: "flex", justifyContent: "flex-start" }}>
                <div style={{ background: "#252525", padding: "10px 16px", borderRadius: "16px 16px 16px 4px" }}>
                  <span style={{ color: "#888", fontSize: "20px", letterSpacing: "4px" }}>...</span>
                </div>
              </div>
            )}

            {/* Quick questions */}
            {showQuick && messages.length === 1 && !isLimitReached && (
              <div style={{ marginTop: "4px" }}>
                <p style={{ color: "#666", fontSize: "11px", marginBottom: "8px" }}>Quick questions:</p>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  {quickQuestions[role]?.map((q, i) => (
                    <button
                      key={i}
                      onClick={() => sendMessage(q)}
                      style={{ background: "#2a2a2a", border: `1px solid ${config.color}40`, borderRadius: "8px", padding: "8px 12px", color: "#ccc", cursor: "pointer", fontSize: "12px", textAlign: "left" }}
                      onMouseEnter={(e) => e.currentTarget.style.background = "#333"}
                      onMouseLeave={(e) => e.currentTarget.style.background = "#2a2a2a"}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{ padding: "10px 12px", borderTop: "1px solid #2a2a2a", display: "flex", gap: "8px", background: "#111" }}>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isLimitReached ? "Daily limit reached — upgrade to continue" : config.placeholder}
              disabled={loading || isLimitReached}
              style={{
                flex: 1, padding: "9px 13px",
                background: isLimitReached ? "#111" : "#1a1a1a",
                border: `1px solid ${isLimitReached ? "#333" : "#444"}`,
                borderRadius: "10px", color: isLimitReached ? "#555" : "#fff",
                fontSize: "13px", outline: "none",
              }}
            />
            <button
              onClick={() => sendMessage()}
              disabled={loading || !input.trim() || isLimitReached}
              style={{
                padding: "9px 13px",
                background: loading || !input.trim() || isLimitReached ? "#333" : config.color,
                border: "none", borderRadius: "10px",
                color: !loading && input.trim() && !isLimitReached && role === "user" ? "#000" : "#fff",
                cursor: loading || !input.trim() || isLimitReached ? "not-allowed" : "pointer",
                fontSize: "15px", flexShrink: 0,
              }}
            >
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  );
}