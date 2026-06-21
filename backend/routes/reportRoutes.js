// backend/routes/reportRoutes.js
const express = require("express");
const router  = express.Router();
const db      = require("../config/db");
const verifyToken    = require("../middleware/verifyToken");
const authorizeRoles = require("../middleware/authorizeRoles");

/* ═══════════════════════════════════════════════
   GET /api/reports/summary
   Overall site stats for the header cards
═══════════════════════════════════════════════ */
router.get("/summary", verifyToken, authorizeRoles("admin"), (req, res) => {
  const queries = {
    totalBooks:      "SELECT COUNT(*) AS v FROM books",
    totalCopies:     "SELECT SUM(total_copies) AS v FROM books",
    availableCopies: "SELECT SUM(available_copies) AS v FROM books",
    issuedOut:       "SELECT COUNT(*) AS v FROM borrow_records WHERE status='borrowed'",
    totalUsers:      "SELECT COUNT(*) AS v FROM users WHERE role='user'",
    totalMembers:    "SELECT COUNT(*) AS v FROM memberships WHERE status='active'",
    overdueBooks:    "SELECT COUNT(*) AS v FROM borrow_records WHERE status='borrowed' AND due_date < NOW()",
    totalReturned:   "SELECT COUNT(*) AS v FROM borrow_records WHERE status='returned'",
    totalFines:      "SELECT COALESCE(SUM(GREATEST(DATEDIFF(NOW(),due_date),0)*(SELECT fine_per_day FROM penalty_settings LIMIT 1)),0) AS v FROM borrow_records WHERE status='borrowed' AND due_date<NOW()",
    pendingRequests: "SELECT COUNT(*) AS v FROM borrow_requests WHERE status='pending'",
    lowStockBooks:   "SELECT COUNT(*) AS v FROM books WHERE available_copies<=2",
    damagedBooks:    "SELECT COUNT(*) AS v FROM borrow_records WHERE damage_level!='none' AND status='returned'",
  };

  const result = {};
  const keys   = Object.keys(queries);
  let done     = 0;

  keys.forEach((key) => {
    db.query(queries[key], (err, rows) => {
      result[key] = err ? 0 : (rows[0].v || 0);
      done++;
      if (done === keys.length) res.json(result);
    });
  });
});

/* ═══════════════════════════════════════════════
   GET /api/reports/books
   Full book inventory
═══════════════════════════════════════════════ */
router.get("/books", verifyToken, authorizeRoles("admin"), (req, res) => {
  db.query(
    `SELECT id, title, author, category, genre, total_copies, available_copies,
            (total_copies - available_copies) AS issued_out,
            isbn, language, publisher, publication_year
     FROM books ORDER BY title ASC`,
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json(rows);
    }
  );
});

/* ═══════════════════════════════════════════════
   GET /api/reports/users
   User activity summary
═══════════════════════════════════════════════ */
router.get("/users", verifyToken, authorizeRoles("admin"), (req, res) => {
  db.query(
    `SELECT u.id, u.email, u.full_name, u.role, u.isActive,
            m.plan_type, m.status AS membership_status,
            COUNT(br.id) AS total_borrows,
            SUM(CASE WHEN br.status='borrowed' THEN 1 ELSE 0 END) AS active_borrows,
            SUM(CASE WHEN br.status='borrowed' AND br.due_date < NOW() THEN 1 ELSE 0 END) AS overdue_count
     FROM users u
     LEFT JOIN memberships m ON m.user_id = u.id
     LEFT JOIN borrow_records br ON br.user_id = u.id
     GROUP BY u.id, u.email, u.full_name, u.role, u.isActive, m.plan_type, m.status
     ORDER BY total_borrows DESC`,
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json(rows);
    }
  );
});

/* ═══════════════════════════════════════════════
   GET /api/reports/borrows
   Issue & Return history
═══════════════════════════════════════════════ */
router.get("/borrows", verifyToken, authorizeRoles("admin"), (req, res) => {
  const { from, to } = req.query;
  let where = "";
  const params = [];
  if (from && to) {
    where = "WHERE br.borrow_date BETWEEN ? AND ?";
    params.push(from, to);
  }
  db.query(
    `SELECT br.id, u.email AS user_email, u.full_name,
            b.title AS book_title, b.author, b.category,
            br.borrow_date, br.due_date, br.return_date,
            br.status, br.renewal_count, br.damage_level, br.damage_fine,
            GREATEST(DATEDIFF(COALESCE(br.return_date,NOW()), br.due_date),0) *
              (SELECT fine_per_day FROM penalty_settings LIMIT 1) AS overdue_fine
     FROM borrow_records br
     JOIN users u ON u.id = br.user_id
     JOIN books b ON b.id = br.book_id
     ${where}
     ORDER BY br.borrow_date DESC LIMIT 200`,
    params,
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json(rows);
    }
  );
});

/* ═══════════════════════════════════════════════
   GET /api/reports/overdue
   All overdue records with fines
═══════════════════════════════════════════════ */
router.get("/overdue", verifyToken, authorizeRoles("admin"), (req, res) => {
  db.query(
    `SELECT br.id, u.email, u.full_name,
            b.title, b.author, br.borrow_date, br.due_date,
            DATEDIFF(NOW(), br.due_date) AS days_overdue,
            DATEDIFF(NOW(), br.due_date) * (SELECT fine_per_day FROM penalty_settings LIMIT 1) AS fine
     FROM borrow_records br
     JOIN users u ON u.id = br.user_id
     JOIN books b ON b.id = br.book_id
     WHERE br.status='borrowed' AND br.due_date < NOW()
     ORDER BY days_overdue DESC`,
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json(rows);
    }
  );
});

/* ═══════════════════════════════════════════════
   GET /api/reports/popular
   Most borrowed books
═══════════════════════════════════════════════ */
router.get("/popular", verifyToken, authorizeRoles("admin"), (req, res) => {
  db.query(
    `SELECT b.id, b.title, b.author, b.category, b.available_copies, b.total_copies,
            COUNT(br.id) AS borrow_count
     FROM books b
     LEFT JOIN borrow_records br ON br.book_id = b.id
     GROUP BY b.id, b.title, b.author, b.category, b.available_copies, b.total_copies
     ORDER BY borrow_count DESC LIMIT 20`,
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json(rows);
    }
  );
});

/* ═══════════════════════════════════════════════
   GET /api/reports/categories
   Category-wise breakdown
═══════════════════════════════════════════════ */
router.get("/categories", verifyToken, authorizeRoles("admin"), (req, res) => {
  db.query(
    `SELECT
       COALESCE(category,'Uncategorized') AS category,
       COUNT(*) AS total_books,
       SUM(total_copies) AS total_copies,
       SUM(available_copies) AS available_copies,
       SUM(total_copies - available_copies) AS issued_out
     FROM books
     GROUP BY category
     ORDER BY total_books DESC`,
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json(rows);
    }
  );
});

/* ═══════════════════════════════════════════════
   GET /api/reports/memberships
   Membership/subscription stats
═══════════════════════════════════════════════ */
router.get("/memberships", verifyToken, authorizeRoles("admin"), (req, res) => {
  db.query(
    `SELECT m.id, u.email, u.full_name, m.plan_type,
            m.fee_paid, m.borrow_limit, m.status,
            m.start_date, m.expiry_date
     FROM memberships m
     JOIN users u ON u.id = m.user_id
     ORDER BY m.start_date DESC`,
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json(rows);
    }
  );
});

module.exports = router;