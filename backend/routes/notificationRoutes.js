// backend/routes/notificationRoutes.js
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const verifyToken = require("../middleware/verifyToken");
const authorizeRoles = require("../middleware/authorizeRoles");

// ── Helper to insert a notification ──
const createNotif = (userId, type, title, message) => {
  db.query(
    "INSERT INTO notifications (user_id, type, title, message) VALUES (?, ?, ?, ?)",
    [userId, type, title, message],
    (err) => { if (err) console.error("Notification insert error:", err.message); }
  );
};
module.exports.createNotif = createNotif;

/* ─────────────────────────────────────────
   GET /api/notifications/my
   Logged-in user's notifications
───────────────────────────────────────── */
router.get("/my", verifyToken, (req, res) => {
  db.query(
    "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50",
    [req.user.id],
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json(result);
    }
  );
});

/* ─────────────────────────────────────────
   GET /api/notifications/unread-count
───────────────────────────────────────── */
router.get("/unread-count", verifyToken, (req, res) => {
  db.query(
    "SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = 0",
    [req.user.id],
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json({ count: result[0].count });
    }
  );
});

/* ─────────────────────────────────────────
   PATCH /api/notifications/read-all
───────────────────────────────────────── */
router.patch("/read-all", verifyToken, (req, res) => {
  db.query(
    "UPDATE notifications SET is_read = 1 WHERE user_id = ?",
    [req.user.id],
    (err) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json({ message: "All marked as read" });
    }
  );
});

/* ─────────────────────────────────────────
   PATCH /api/notifications/read/:id
───────────────────────────────────────── */
router.patch("/read/:id", verifyToken, (req, res) => {
  db.query(
    "UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?",
    [req.params.id, req.user.id],
    (err) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json({ message: "Marked as read" });
    }
  );
});

/* ─────────────────────────────────────────
   DELETE /api/notifications/:id
───────────────────────────────────────── */
router.delete("/:id", verifyToken, (req, res) => {
  db.query(
    "DELETE FROM notifications WHERE id = ? AND user_id = ?",
    [req.params.id, req.user.id],
    (err) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json({ message: "Deleted" });
    }
  );
});

/* ─────────────────────────────────────────
   GET /api/notifications/admin-alerts
   Low stock + damaged books
───────────────────────────────────────── */
router.get("/admin-alerts", verifyToken, authorizeRoles("admin", "librarian"), (req, res) => {
  db.query(
    `SELECT id, title, author, available_copies, total_copies
     FROM books WHERE available_copies <= 2 ORDER BY available_copies ASC`,
    (err, lowStock) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      db.query(
        `SELECT br.id, b.title, b.author, u.email AS returned_by,
                br.damage_level, br.damage_fine, br.return_date
         FROM borrow_records br
         JOIN books b ON b.id = br.book_id
         JOIN users u ON u.id = br.user_id
         WHERE br.damage_level != 'none' AND br.status = 'returned'
         ORDER BY br.return_date DESC LIMIT 20`,
        (err2, damaged) => {
          if (err2) return res.status(500).json({ message: "DB Error" });
          res.json({ lowStock, damaged });
        }
      );
    }
  );
});

/* ─────────────────────────────────────────
   POST /api/notifications/create
   Admin/librarian sends a notification to a user
───────────────────────────────────────── */
router.post("/create", verifyToken, authorizeRoles("admin", "librarian"), (req, res) => {
  const { user_id, type, title, message } = req.body;
  if (!user_id || !title || !message)
    return res.status(400).json({ message: "user_id, title and message are required" });

  db.query(
    "INSERT INTO notifications (user_id, type, title, message) VALUES (?, ?, ?, ?)",
    [user_id, type || "general", title, message],
    (err) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.status(201).json({ message: "Notification sent" });
    }
  );
});

/* ─────────────────────────────────────────
   POST /api/notifications/test
   ✅ TEST ENDPOINT — creates a sample notification for yourself
   Only works in development
───────────────────────────────────────── */
router.post("/test", verifyToken, (req, res) => {
  const types = ["due_soon", "overdue", "renewal", "low_stock", "damaged", "general"];
  const type = req.body.type || "general";
  if (!types.includes(type))
    return res.status(400).json({ message: `type must be one of: ${types.join(", ")}` });

  const samples = {
    due_soon:  { title: "Book Due Soon",       message: "Your book \"The Alchemist\" is due in 2 days (test notification)." },
    overdue:   { title: "Book Overdue",         message: "\"1984\" is 3 days overdue. Current fine: Rs.15 (test notification)." },
    renewal:   { title: "Book Renewed",         message: "\"Harry Potter\" has been renewed. New due date: 01/04/2026 (test notification)." },
    low_stock: { title: "Low Stock Alert",      message: "\"Atomic Habits\" has only 1 copy remaining (test notification)." },
    damaged:   { title: "Damaged Book Report",  message: "\"Clean Code\" was returned with minor damage (test notification)." },
    general:   { title: "Library Notice",       message: "The library will be closed on Sunday for maintenance (test notification)." },
  };

  const { title, message } = samples[type];

  db.query(
    "INSERT INTO notifications (user_id, type, title, message) VALUES (?, ?, ?, ?)",
    [req.user.id, type, title, message],
    (err) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.status(201).json({ message: `Test notification (${type}) created for your account!` });
    }
  );
});

module.exports = router;