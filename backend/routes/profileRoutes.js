// backend/routes/profileRoutes.js
const express = require("express");
const router  = express.Router();
const db      = require("../config/db");
const verifyToken = require("../middleware/verifyToken");

/* ─────────────────────────────────────────
   GET /api/profile
   Get logged-in user's profile
───────────────────────────────────────── */
router.get("/", verifyToken, (req, res) => {
  db.query(
    `SELECT id, email, role, full_name, phone, avatar_url, bio, email_notify, isActive
     FROM users WHERE id = ?`,
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      if (!rows.length) return res.status(404).json({ message: "User not found" });
      res.json(rows[0]);
    }
  );
});

/* ─────────────────────────────────────────
   PUT /api/profile
   Update profile (name, phone, bio, avatar_url, email_notify)
───────────────────────────────────────── */
router.put("/", verifyToken, (req, res) => {
  const { full_name, phone, bio, avatar_url, email_notify } = req.body;

  db.query(
    `UPDATE users
     SET full_name    = COALESCE(?, full_name),
         phone        = COALESCE(?, phone),
         bio          = COALESCE(?, bio),
         avatar_url   = COALESCE(?, avatar_url),
         email_notify = COALESCE(?, email_notify)
     WHERE id = ?`,
    [
      full_name    ?? null,
      phone        ?? null,
      bio          ?? null,
      avatar_url   ?? null,
      email_notify ?? null,
      req.user.id,
    ],
    (err) => {
      if (err) return res.status(500).json({ message: "Update failed", detail: err.message });
      res.json({ message: "Profile updated successfully" });
    }
  );
});

/* ─────────────────────────────────────────
   PUT /api/profile/change-password
───────────────────────────────────────── */
router.put("/change-password", verifyToken, (req, res) => {
  const bcrypt = require("bcryptjs");
  const { current_password, new_password } = req.body;

  if (!current_password || !new_password)
    return res.status(400).json({ message: "Both current and new password required" });
  if (new_password.length < 6)
    return res.status(400).json({ message: "New password must be at least 6 characters" });

  db.query("SELECT password FROM users WHERE id = ?", [req.user.id], async (err, rows) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    if (!rows.length) return res.status(404).json({ message: "User not found" });

    const match = await bcrypt.compare(current_password, rows[0].password);
    if (!match) return res.status(400).json({ message: "Current password is incorrect" });

    const hashed = await bcrypt.hash(new_password, 10);
    db.query("UPDATE users SET password = ? WHERE id = ?", [hashed, req.user.id], (updateErr) => {
      if (updateErr) return res.status(500).json({ message: "Password update failed" });
      res.json({ message: "Password changed successfully" });
    });
  });
});

module.exports = router;