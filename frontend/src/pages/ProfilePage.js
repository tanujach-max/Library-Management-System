// frontend/src/pages/ProfilePage.js
import { useEffect, useState, useCallback, useRef } from "react";
import axios from "axios";

const AVATAR_PRESETS = [
  "https://api.dicebear.com/7.x/avataaars/svg?seed=library1",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=library2",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=library3",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=library4",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=library5",
  "https://api.dicebear.com/7.x/avataaars/svg?seed=library6",
];

export default function ProfilePage() {
  const token   = localStorage.getItem("token");
  const userObj = JSON.parse(localStorage.getItem("user") || "{}");
  const role    = (userObj.role || "").toLowerCase();

  const [profile, setProfile]     = useState(null);
  const [loading, setLoading]     = useState(true);
  const [saving, setSaving]       = useState(false);
  const [saveMsg, setSaveMsg]     = useState("");
  const [activeTab, setActiveTab] = useState("profile");
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  const [form, setForm] = useState({ full_name: "", phone: "", bio: "", avatar_url: "", email_notify: 1 });
  const [pwForm, setPwForm]   = useState({ current_password: "", new_password: "", confirm: "" });
  const [pwMsg, setPwMsg]     = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const fileRef = useRef();

  const fetchProfile = useCallback(async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfile(res.data);
      setForm({
        full_name:    res.data.full_name    || "",
        phone:        res.data.phone        || "",
        bio:          res.data.bio          || "",
        avatar_url:   res.data.avatar_url   || "",
        email_notify: res.data.email_notify ?? 1,
      });
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [token]);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const handleSave = async () => {
    setSaving(true); setSaveMsg("");
    try {
      await axios.put("http://localhost:5000/api/profile", form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const updated = { ...userObj, full_name: form.full_name, avatar_url: form.avatar_url };
      localStorage.setItem("user", JSON.stringify(updated));
      setSaveMsg("success");
      fetchProfile();
    } catch (err) {
      setSaveMsg("error:" + (err.response?.data?.message || "Save failed"));
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(""), 4000);
    }
  };

  const handlePasswordChange = async () => {
    if (!pwForm.current_password || !pwForm.new_password)
      return setPwMsg("error:Fill in all fields");
    if (pwForm.new_password !== pwForm.confirm)
      return setPwMsg("error:New passwords don't match");
    if (pwForm.new_password.length < 6)
      return setPwMsg("error:Password must be at least 6 characters");

    setPwSaving(true); setPwMsg("");
    try {
      await axios.put("http://localhost:5000/api/profile/change-password", {
        current_password: pwForm.current_password,
        new_password:     pwForm.new_password,
      }, { headers: { Authorization: `Bearer ${token}` } });
      setPwMsg("success");
      setPwForm({ current_password: "", new_password: "", confirm: "" });
    } catch (err) {
      setPwMsg("error:" + (err.response?.data?.message || "Failed"));
    } finally {
      setPwSaving(false);
      setTimeout(() => setPwMsg(""), 4000);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert("Image must be under 2MB"); return; }
    const reader = new FileReader();
    reader.onload = () => setForm((p) => ({ ...p, avatar_url: reader.result }));
    reader.readAsDataURL(file);
  };

  const roleColor = role === "admin" ? "#c0392b" : role === "librarian" ? "#2563eb" : "#059669";
  const roleBg    = role === "admin" ? "#fee2e2" : role === "librarian" ? "#dbeafe" : "#d1fae5";
  const roleBorder= role === "admin" ? "#fca5a5" : role === "librarian" ? "#93c5fd" : "#6ee7b7";
  const initials  = (form.full_name || profile?.email || "U").charAt(0).toUpperCase();

  if (loading) return (
    <div style={{ color: "#94a3b8", padding: "60px", textAlign: "center", fontFamily: "'Outfit', sans-serif" }}>
      Loading profile…
    </div>
  );

  return (
    <div style={{ maxWidth: "720px", fontFamily: "'Outfit', 'Segoe UI', sans-serif" }}>

      {/* ── PAGE HEADER ── */}
      <div style={{ marginBottom: "24px" }}>
        <h1 style={titleStyle}>My Profile</h1>
        <p style={{ color: "#94a3b8", fontSize: "13px", margin: "4px 0 0" }}>
          Manage your account information and preferences
        </p>
      </div>

      {/* ── PROFILE CARD HEADER ── */}
      <div style={{
        background: "#ffffff", border: "1px solid #fde8e8",
        borderRadius: "16px", padding: "28px",
        marginBottom: "20px",
        display: "flex", alignItems: "center", gap: "24px", flexWrap: "wrap",
        boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
      }}>
        {/* Avatar */}
        <div style={{ position: "relative", flexShrink: 0 }}>
          <div style={{
            width: "90px", height: "90px", borderRadius: "50%",
            background: form.avatar_url ? "transparent" : `linear-gradient(135deg, ${roleColor}, ${roleColor}88)`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "36px", fontWeight: "900", color: "#fff",
            overflow: "hidden", border: `3px solid ${roleBorder}`,
            boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
          }}>
            {form.avatar_url
              ? <img src={form.avatar_url} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              : initials
            }
          </div>
          <button
            onClick={() => setShowAvatarPicker(!showAvatarPicker)}
            style={{
              position: "absolute", bottom: "0", right: "0",
              width: "28px", height: "28px", borderRadius: "50%",
              background: "#c0392b", border: "2px solid #fff",
              cursor: "pointer", fontSize: "12px",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
            }}
            title="Change avatar"
          >
            ✏️
          </button>
        </div>

        <div style={{ flex: 1 }}>
          <h2 style={{ color: "#1e293b", fontSize: "20px", fontWeight: "800", margin: "0 0 4px", fontFamily: "'Syne', sans-serif" }}>
            {form.full_name || profile?.email}
          </h2>
          <p style={{ color: "#94a3b8", fontSize: "13px", margin: "0 0 10px" }}>{profile?.email}</p>
          <span style={{
            display: "inline-block", padding: "3px 12px", borderRadius: "20px",
            fontSize: "11px", fontWeight: "700", textTransform: "uppercase",
            letterSpacing: "0.5px",
            background: roleBg, color: roleColor, border: `1px solid ${roleBorder}`,
          }}>
            {role}
          </span>
        </div>

        {/* Email notify toggle */}
        <div style={{ textAlign: "center" }}>
          <p style={{ color: "#94a3b8", fontSize: "10px", margin: "0 0 8px", letterSpacing: "1.5px", fontWeight: "700", textTransform: "uppercase" }}>
            Email Alerts
          </p>
          <div
            onClick={() => setForm((p) => ({ ...p, email_notify: p.email_notify ? 0 : 1 }))}
            style={{
              width: "48px", height: "26px", borderRadius: "13px",
              background: form.email_notify ? "#059669" : "#e2e8f0",
              position: "relative", cursor: "pointer", transition: "background 0.2s",
              margin: "0 auto",
            }}
          >
            <div style={{
              position: "absolute", top: "3px",
              left: form.email_notify ? "25px" : "3px",
              width: "20px", height: "20px", borderRadius: "50%",
              background: "#fff", transition: "left 0.2s",
              boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
            }} />
          </div>
          <p style={{ color: form.email_notify ? "#059669" : "#94a3b8", fontSize: "10px", marginTop: "6px", fontWeight: "600" }}>
            {form.email_notify ? "ON" : "OFF"}
          </p>
        </div>
      </div>

      {/* ── AVATAR PICKER ── */}
      {showAvatarPicker && (
        <div style={{
          background: "#ffffff", border: "1px solid #fde8e8",
          borderRadius: "14px", padding: "20px", marginBottom: "20px",
          boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
        }}>
          <p style={{ color: "#94a3b8", fontSize: "11px", fontWeight: "700", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "14px" }}>
            Choose Avatar
          </p>

          <div style={{ marginBottom: "16px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleFileUpload} />
            <button
              onClick={() => fileRef.current.click()}
              style={{
                padding: "9px 18px", background: "#fff5f5",
                border: "1px solid #fca5a5", borderRadius: "8px",
                color: "#c0392b", cursor: "pointer", fontSize: "13px",
                fontWeight: "600", fontFamily: "inherit", transition: "all 0.15s",
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "#fee2e2"}
              onMouseLeave={(e) => e.currentTarget.style.background = "#fff5f5"}
            >
              📁 Upload Photo
            </button>
            {form.avatar_url && (
              <button
                onClick={() => setForm((p) => ({ ...p, avatar_url: "" }))}
                style={{
                  padding: "9px 18px", background: "#fee2e2",
                  border: "1px solid #fca5a5", borderRadius: "8px",
                  color: "#dc2626", cursor: "pointer", fontSize: "13px",
                  fontWeight: "600", fontFamily: "inherit",
                }}
              >
                Remove Photo
              </button>
            )}
          </div>

          <p style={{ color: "#94a3b8", fontSize: "11px", marginBottom: "12px", fontWeight: "600" }}>Or pick a preset:</p>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {AVATAR_PRESETS.map((url, i) => (
              <div
                key={i}
                onClick={() => { setForm((p) => ({ ...p, avatar_url: url })); setShowAvatarPicker(false); }}
                style={{
                  width: "52px", height: "52px", borderRadius: "50%",
                  overflow: "hidden", cursor: "pointer",
                  border: form.avatar_url === url ? "3px solid #c0392b" : "3px solid #e2e8f0",
                  transition: "border 0.15s",
                }}
              >
                <img src={url} alt={`avatar-${i}`} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TABS ── */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        {["profile", "security"].map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            style={{
              padding: "8px 22px", border: "none", borderRadius: "8px",
              cursor: "pointer", fontSize: "13px", fontFamily: "inherit",
              fontWeight: activeTab === t ? "700" : "500",
              background: activeTab === t ? "#c0392b" : "#ffffff",
              color:      activeTab === t ? "#ffffff" : "#64748b",
              border:     activeTab === t ? "1px solid #c0392b" : "1px solid #e2e8f0",
              transition: "all 0.15s",
            }}
          >
            {t === "profile" ? "👤 Profile Info" : "🔐 Security"}
          </button>
        ))}
      </div>

      {/* ── PROFILE TAB ── */}
      {activeTab === "profile" && (
        <div style={{
          background: "#ffffff", border: "1px solid #fde8e8",
          borderRadius: "14px", padding: "26px",
          boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
        }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
            <Field label="Full Name" value={form.full_name}
              onChange={(v) => setForm((p) => ({ ...p, full_name: v }))}
              placeholder="Your full name" />
            <Field label="Phone Number" value={form.phone}
              onChange={(v) => setForm((p) => ({ ...p, phone: v }))}
              placeholder="+91 9876543210" />
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Email Address</label>
            <input value={profile?.email || ""} disabled
              style={{ ...inputStyle, opacity: 0.5, cursor: "not-allowed", background: "#f8fafc" }} />
            <p style={{ color: "#94a3b8", fontSize: "11px", marginTop: "4px" }}>Email cannot be changed</p>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={labelStyle}>Bio</label>
            <textarea
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              placeholder="Tell us a little about yourself..."
              rows={3}
              style={{ ...inputStyle, resize: "vertical", lineHeight: "1.5" }}
            />
          </div>

          {/* Email notification row */}
          <div style={{
            background: "#fff5f5", border: "1px solid #fde8e8",
            borderRadius: "10px", padding: "16px", marginBottom: "22px",
            display: "flex", justifyContent: "space-between", alignItems: "center",
          }}>
            <div>
              <p style={{ color: "#1e293b", fontWeight: "600", fontSize: "14px", margin: "0 0 3px" }}>📧 Email Notifications</p>
              <p style={{ color: "#94a3b8", fontSize: "12px", margin: 0 }}>
                Receive emails for due dates, overdue alerts, approvals, and renewals
              </p>
            </div>
            <div
              onClick={() => setForm((p) => ({ ...p, email_notify: p.email_notify ? 0 : 1 }))}
              style={{
                width: "48px", height: "26px", borderRadius: "13px",
                background: form.email_notify ? "#059669" : "#e2e8f0",
                position: "relative", cursor: "pointer", transition: "background 0.2s", flexShrink: 0,
              }}
            >
              <div style={{
                position: "absolute", top: "3px",
                left: form.email_notify ? "25px" : "3px",
                width: "20px", height: "20px", borderRadius: "50%",
                background: "#fff", transition: "left 0.2s",
                boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
              }} />
            </div>
          </div>

          {saveMsg && (
            <div style={{
              padding: "10px 14px", borderRadius: "8px", marginBottom: "16px", fontSize: "13px", fontWeight: "600",
              background: saveMsg === "success" ? "#d1fae5" : "#fee2e2",
              color:      saveMsg === "success" ? "#065f46" : "#dc2626",
              border:     `1px solid ${saveMsg === "success" ? "#6ee7b7" : "#fca5a5"}`,
            }}>
              {saveMsg === "success" ? "✅ Profile saved successfully!" : `❌ ${saveMsg.replace("error:", "")}`}
            </div>
          )}

          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              padding: "11px 30px",
              background: saving ? "#f1f5f9" : "#c0392b",
              border: "none", borderRadius: "8px",
              color: saving ? "#94a3b8" : "#fff",
              fontWeight: "700", fontSize: "14px",
              cursor: saving ? "not-allowed" : "pointer",
              fontFamily: "inherit", transition: "all 0.15s",
            }}
            onMouseEnter={(e) => { if (!saving) e.currentTarget.style.background = "#a93226"; }}
            onMouseLeave={(e) => { if (!saving) e.currentTarget.style.background = "#c0392b"; }}
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      )}

      {/* ── SECURITY TAB ── */}
      {activeTab === "security" && (
        <div style={{
          background: "#ffffff", border: "1px solid #fde8e8",
          borderRadius: "14px", padding: "26px",
          boxShadow: "0 1px 6px rgba(0,0,0,0.05)",
        }}>
          <h3 style={{ color: "#1e293b", fontSize: "16px", fontWeight: "700", marginBottom: "20px", fontFamily: "'Syne', sans-serif" }}>
            Change Password
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "400px" }}>
            <Field label="Current Password" value={pwForm.current_password} type="password"
              onChange={(v) => setPwForm((p) => ({ ...p, current_password: v }))} placeholder="••••••••" />
            <Field label="New Password" value={pwForm.new_password} type="password"
              onChange={(v) => setPwForm((p) => ({ ...p, new_password: v }))} placeholder="Min 6 characters" />
            <Field label="Confirm New Password" value={pwForm.confirm} type="password"
              onChange={(v) => setPwForm((p) => ({ ...p, confirm: v }))} placeholder="Repeat new password" />
          </div>

          {pwMsg && (
            <div style={{
              padding: "10px 14px", borderRadius: "8px", margin: "16px 0", fontSize: "13px", fontWeight: "600",
              background: pwMsg === "success" ? "#d1fae5" : "#fee2e2",
              color:      pwMsg === "success" ? "#065f46" : "#dc2626",
              border:     `1px solid ${pwMsg === "success" ? "#6ee7b7" : "#fca5a5"}`,
            }}>
              {pwMsg === "success" ? "✅ Password changed successfully!" : `❌ ${pwMsg.replace("error:", "")}`}
            </div>
          )}

          <button
            onClick={handlePasswordChange}
            disabled={pwSaving}
            style={{
              marginTop: "18px", padding: "11px 30px",
              background: pwSaving ? "#f1f5f9" : "#2563eb",
              border: "none", borderRadius: "8px",
              color: pwSaving ? "#94a3b8" : "#fff",
              fontWeight: "700", fontSize: "14px",
              cursor: pwSaving ? "not-allowed" : "pointer",
              fontFamily: "inherit", transition: "all 0.15s",
            }}
            onMouseEnter={(e) => { if (!pwSaving) e.currentTarget.style.background = "#1d4ed8"; }}
            onMouseLeave={(e) => { if (!pwSaving) e.currentTarget.style.background = "#2563eb"; }}
          >
            {pwSaving ? "Updating…" : "Update Password"}
          </button>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = "text" }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <input
        type={type} value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={inputStyle}
        onFocus={(e) => e.target.style.borderColor = "#fca5a5"}
        onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
      />
    </div>
  );
}

const titleStyle = {
  fontFamily: "'Syne', Georgia, sans-serif",
  fontSize: "26px", fontWeight: "800",
  color: "#1e293b", margin: 0, letterSpacing: "-0.3px",
};

const labelStyle = {
  display: "block", color: "#64748b",
  fontSize: "11px", fontWeight: "700",
  marginBottom: "6px", letterSpacing: "1px",
  textTransform: "uppercase",
};

const inputStyle = {
  width: "100%", padding: "10px 14px",
  background: "#fafafa", border: "1px solid #e2e8f0",
  borderRadius: "8px", color: "#1e293b", fontSize: "14px",
  outline: "none", boxSizing: "border-box",
  transition: "border-color 0.2s", fontFamily: "inherit",
};