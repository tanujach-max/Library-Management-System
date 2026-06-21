// backend/routes/userRoutes.js
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const verifyToken = require("../middleware/verifyToken");
const authorizeRoles = require("../middleware/authorizeRoles");

/* ═══════════════════════════════════════════════
   GET /api/users — all users (admin + librarian)
═══════════════════════════════════════════════ */
router.get("/", verifyToken, authorizeRoles("admin", "librarian"), (req, res) => {
  db.query(
    "SELECT id, email, role, isActive FROM users ORDER BY id DESC",
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json(result);
    }
  );
});

/* ═══════════════════════════════════════════════
   GET /api/users/members
   Users with role=user + membership info
═══════════════════════════════════════════════ */
router.get("/members", verifyToken, authorizeRoles("admin", "librarian"), (req, res) => {
  db.query(
    `SELECT
       u.id, u.email, u.isActive,
       m.plan_type,
       m.status        AS membership_status,
       m.expiry_date,
       m.borrow_limit,
       COUNT(br.id)    AS total_borrows
     FROM users u
     LEFT JOIN memberships m ON m.user_id = u.id
     LEFT JOIN borrow_records br ON br.user_id = u.id
     WHERE u.role = 'user'
     GROUP BY u.id, u.email, u.isActive, m.plan_type, m.status, m.expiry_date, m.borrow_limit
     ORDER BY u.id DESC`,
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json(result);
    }
  );
});

/* ═══════════════════════════════════════════════
   GET /api/users/:id/borrow-history
   Full borrow history for one member
═══════════════════════════════════════════════ */
router.get("/:id/borrow-history", verifyToken, authorizeRoles("admin", "librarian"), (req, res) => {
  const userId = req.params.id;
  const fineExpr = "(SELECT fine_per_day FROM penalty_settings LIMIT 1)";

  // Get member info
  db.query(
    `SELECT u.id, u.email, u.isActive, m.plan_type, m.status, m.expiry_date, m.borrow_limit
     FROM users u
     LEFT JOIN memberships m ON m.user_id = u.id
     WHERE u.id = ?`,
    [userId],
    (err, memberRows) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      if (!memberRows.length)
        return res.status(404).json({ message: "Member not found" });

      // Get borrow history
      db.query(
        `SELECT
           br.id,
           b.title,
           b.author,
           b.image_url,
           br.borrow_date,
           br.due_date,
           br.return_date,
           br.status,
           br.damage_level,
           br.damage_fine,
           GREATEST(DATEDIFF(NOW(), br.due_date), 0) * ${fineExpr} AS fine
         FROM borrow_records br
         JOIN books b ON b.id = br.book_id
         WHERE br.user_id = ?
         ORDER BY br.borrow_date DESC`,
        [userId],
        (histErr, histRows) => {
          if (histErr) return res.status(500).json({ message: "DB Error" });
          res.json({ member: memberRows[0], history: histRows });
        }
      );
    }
  );
});

/* ═══════════════════════════════════════════════
   PUT /api/users/:id — update role (admin only)
═══════════════════════════════════════════════ */
router.put("/:id", verifyToken, authorizeRoles("admin"), (req, res) => {
  const { role } = req.body;
  db.query(
    "UPDATE users SET role = ? WHERE id = ?",
    [role, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ message: "Update failed" });
      res.json({ message: "Role updated successfully" });
    }
  );
});

/* ═══════════════════════════════════════════════
   PATCH /api/users/block/:id — block/unblock
═══════════════════════════════════════════════ */
router.patch("/block/:id", verifyToken, authorizeRoles("admin"), (req, res) => {
  db.query(
    "UPDATE users SET isActive = NOT isActive WHERE id = ?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json({ message: "Operation failed" });
      res.json({ message: "User status updated" });
    }
  );
});

/* ═══════════════════════════════════════════════
   DELETE /api/users/:id — delete user (admin only)
═══════════════════════════════════════════════ */
router.delete("/:id", verifyToken, authorizeRoles("admin"), (req, res) => {
  db.query("DELETE FROM users WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ message: "Delete failed" });
    res.json({ message: "User deleted successfully" });
  });
});

module.exports = router;