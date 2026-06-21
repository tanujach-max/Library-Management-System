// backend/routes/auth.js — FULL FIXED FILE
const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");

const verifyToken = require("../middleware/verifyToken");
const authorizeRoles = require("../middleware/authorizeRoles");
const db = require("../config/db");
const User = require("../models/User");
const { sendWelcomeEmail } = require("../emailService");
require("dotenv").config();

/* ─────────────────────────────────────────────────────────────────
   EMAIL HELPER
───────────────────────────────────────────────────────────────── */
const sendOTP = async (email, otp) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
  await transporter.sendMail({
    from: `"Library System" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "OTP Verification - Library System",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px;border:1px solid #ddd;border-radius:10px;">
        <h2 style="color:#4A90E2;">Library Management System</h2>
        <p>Your OTP for verification:</p>
        <h1 style="letter-spacing:10px;color:#222;font-size:36px;">${otp}</h1>
        <p style="color:#888;">Valid for <strong>5 minutes</strong>. Do not share this.</p>
      </div>
    `,
  });
};

/* ─────────────────────────────────────────────────────────────────
   SIGNUP
───────────────────────────────────────────────────────────────── */
router.post("/signup", async (req, res) => {
  try {
    let { email, password, role, secretKey } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password required" });

    role = role ? role.toLowerCase() : "user";
    const allowedRoles = ["user", "admin", "librarian"];
    if (!allowedRoles.includes(role))
      return res.status(400).json({ message: "Invalid role selected" });

    if (role === "admin" && secretKey !== process.env.ADMIN_SECRET)
      return res.status(403).json({ message: "Invalid Admin Secret Key" });
    if (role === "librarian" && secretKey !== process.env.LIBRARIAN_SECRET)
      return res.status(403).json({ message: "Invalid Librarian Secret Key" });

    User.findByEmail(email, async (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });

      if (result.length > 0 && !result[0].isVerified) {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);
        db.query("UPDATE users SET otp = ?, otpExpiry = ? WHERE email = ?", [otp, otpExpiry, email], async (updateErr) => {
          if (updateErr) return res.status(500).json({ message: "Failed to resend OTP" });
          await sendOTP(email, otp);
          return res.json({ message: "Account not verified. New OTP sent to your email." });
        });
        return;
      }

      if (result.length > 0 && result[0].isVerified)
        return res.status(400).json({ message: "Email already registered. Please login." });

      const hashedPassword = await bcrypt.hash(password, 10);
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

      User.create({ email, password: hashedPassword, role, otp, otpExpiry }, async (err) => {
        if (err) return res.status(500).json({ message: "Signup failed" });
        await sendOTP(email, otp);
        res.json({ message: "OTP sent to your email. Please verify." });
      });
    });
  } catch (err) {
    console.error("Signup error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* ─────────────────────────────────────────────────────────────────
   VERIFY OTP
───────────────────────────────────────────────────────────────── */
router.post("/verify-otp", (req, res) => {
  const { email, otp } = req.body;
  User.findByEmail(email, (err, result) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    if (result.length === 0) return res.status(400).json({ message: "User not found" });
    const user = result[0];
    if (user.otp !== otp) return res.status(400).json({ message: "Invalid OTP" });
    if (new Date(user.otpExpiry) < new Date())
      return res.status(400).json({ message: "OTP expired. Please signup again." });
    User.verifyUser(email, () => res.json({ message: "Email verified! You can now login." }));
  });
});

/* ─────────────────────────────────────────────────────────────────
   ✅ FIXED LOGIN
   - Handles both isVerified = NULL (admin-created users) and 0/1
───────────────────────────────────────────────────────────────── */
router.post("/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "Email and password required" });

  User.findByEmail(email, async (err, result) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    if (result.length === 0)
      return res.status(404).json({ message: "No account found with this email" });

    const user = result[0];

    // ✅ FIX: isVerified = NULL means admin-created user → allow login
    // Only block if isVerified is explicitly 0 (signed up but not verified OTP)
    if (user.isVerified === 0) {
      return res.status(400).json({
        message: "Email not verified. Please check your email for the OTP.",
        notVerified: true,
      });
    }

    if (user.isActive === 0 || user.isActive === false)
      return res.status(403).json({
        message: "Your account has been blocked. Please contact the administrator.",
      });

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(400).json({ message: "Incorrect password" });

    const token = jwt.sign(
      { id: user.id, role: user.role, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      token,
      message: "Login successful",
      user: {
        id:         user.id,
        email:      user.email,
        role:       user.role,
        full_name:  user.full_name  || null,
        phone:      user.phone      || null,
        avatar_url: user.avatar_url || null,
      },
    });
  });
});

/* ─────────────────────────────────────────────────────────────────
   ADMIN ONLY TEST
───────────────────────────────────────────────────────────────── */
router.get("/admin-only", verifyToken, authorizeRoles("admin"), (req, res) => {
  res.json({ message: "Welcome Admin" });
});

/* ─────────────────────────────────────────────────────────────────
   CHANGE PASSWORD
───────────────────────────────────────────────────────────────── */
router.post("/change-password", verifyToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.id;
  db.query("SELECT * FROM users WHERE id = ?", [userId], async (err, result) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    if (!result.length) return res.status(404).json({ message: "User not found" });
    const user = result[0];
    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) return res.status(400).json({ message: "Current password is incorrect" });
    const hashed = await bcrypt.hash(newPassword, 10);
    db.query("UPDATE users SET password = ? WHERE id = ?", [hashed, userId], () =>
      res.json({ message: "Password updated successfully" })
    );
  });
});

/* ─────────────────────────────────────────────────────────────────
   ✅ FIXED ADMIN CREATE USER
   - Now sets isVerified = 1 so admin-created users can login
───────────────────────────────────────────────────────────────── */
router.post("/admin-create-user", verifyToken, authorizeRoles("admin"), async (req, res) => {
  const { full_name, email, password, role, phone } = req.body;

  if (!full_name || !email || !password)
    return res.status(400).json({ message: "Name, email and password are required" });

  const validRoles = ["user", "librarian"];
  if (!validRoles.includes(role))
    return res.status(400).json({ message: "Role must be 'user' or 'librarian'" });

  if (password.length < 6)
    return res.status(400).json({ message: "Password must be at least 6 characters" });

  db.query("SELECT id FROM users WHERE email = ?", [email], async (err, existing) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    if (existing.length)
      return res.status(400).json({ message: "An account with this email already exists" });

    const hashed = await bcrypt.hash(password, 10);

    // ✅ isVerified = 1 so they can login immediately (no OTP needed)
    db.query(
      "INSERT INTO users (full_name, email, password, role, phone, isActive, isVerified) VALUES (?, ?, ?, ?, ?, 1, 1)",
      [full_name, email, hashed, role, phone || null],
      (insertErr) => {
        if (insertErr)
          return res.status(500).json({ message: "Failed to create user", detail: insertErr.message });

        // Welcome notification
        db.query("SELECT id FROM users WHERE email = ?", [email], (nErr, newUser) => {
          if (!nErr && newUser.length) {
            db.query(
              "INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'general', 'Welcome!', ?)",
              [newUser[0].id, `Welcome to the Library, ${full_name}! Your ${role} account has been created by the admin.`]
            );
          }
        });

        // Welcome email
        sendWelcomeEmail(email, full_name);

        res.status(201).json({ message: `${role} account created successfully for ${email}` });
      }
    );
  });
});

module.exports = router;