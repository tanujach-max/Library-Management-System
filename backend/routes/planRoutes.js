// backend/routes/planRoutes.js
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const verifyToken = require("../middleware/verifyToken");
const authorizeRoles = require("../middleware/authorizeRoles");

// ── 3 fixed plan definitions (single source of truth on backend)
const PLANS = {
  basic:   { plan_type: "basic",   fee: 199,  borrow_limit: 2,  duration_months: 1 },
  medium:  { plan_type: "medium",  fee: 499,  borrow_limit: 5,  duration_months: 3 },
  premium: { plan_type: "premium", fee: 999,  borrow_limit: 10, duration_months: 6 },
};

/* ═══════════════════════════════════════════════════════
   GET /api/plans/tiers
   Public — returns the 3 plan definitions for frontend
═══════════════════════════════════════════════════════ */
router.get("/tiers", (req, res) => {
  res.json(Object.values(PLANS));
});

/* ═══════════════════════════════════════════════════════
   GET /api/plans/my-membership
   User — get their own current membership
═══════════════════════════════════════════════════════ */
router.get("/my-membership", verifyToken, (req, res) => {
  const userId = req.user.id;

  db.query(
    `SELECT * FROM memberships WHERE user_id = ? LIMIT 1`,
    [userId],
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      if (!rows.length) return res.status(404).json({ message: "No membership found" });

      const m = rows[0];
      // Auto-expire if past expiry date
      if (new Date(m.expiry_date) < new Date() && m.status === "active") {
        db.query("UPDATE memberships SET status = 'expired' WHERE id = ?", [m.id]);
        m.status = "expired";
      }

      res.json(m);
    }
  );
});

/* ═══════════════════════════════════════════════════════
   POST /api/plans/activate
   User — activate membership after Razorpay payment
   Body: { plan_type, razorpay_payment_id, razorpay_order_id }
═══════════════════════════════════════════════════════ */
router.post("/activate", verifyToken, (req, res) => {
  const userId = req.user.id;
  const { plan_type, razorpay_payment_id, razorpay_order_id } = req.body;

  const plan = PLANS[plan_type];
  if (!plan) return res.status(400).json({ message: "Invalid plan type" });

  const startDate = new Date();
  const expiryDate = new Date(startDate);
  expiryDate.setMonth(expiryDate.getMonth() + plan.duration_months);

  // Upsert — if user already has membership, upgrade it
  db.query(
    `INSERT INTO memberships 
       (user_id, plan_type, fee_paid, borrow_limit, start_date, expiry_date, status, razorpay_payment_id, razorpay_order_id)
     VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?)
     ON DUPLICATE KEY UPDATE
       plan_type = VALUES(plan_type),
       fee_paid = VALUES(fee_paid),
       borrow_limit = VALUES(borrow_limit),
       start_date = VALUES(start_date),
       expiry_date = VALUES(expiry_date),
       status = 'active',
       razorpay_payment_id = VALUES(razorpay_payment_id),
       razorpay_order_id = VALUES(razorpay_order_id)`,
    [userId, plan.plan_type, plan.fee, plan.borrow_limit, startDate, expiryDate, razorpay_payment_id || null, razorpay_order_id || null],
    (err) => {
      if (err) {
        console.error("Activate membership error:", err);
        return res.status(500).json({ message: "Failed to activate membership" });
      }
      res.json({
        message: `${plan.plan_type.charAt(0).toUpperCase() + plan.plan_type.slice(1)} membership activated!`,
        expiry_date: expiryDate,
        borrow_limit: plan.borrow_limit,
      });
    }
  );
});

/* ═══════════════════════════════════════════════════════
   GET /api/plans/all-memberships
   Admin/Librarian — see all user memberships
═══════════════════════════════════════════════════════ */
router.get(
  "/all-memberships",
  verifyToken,
  authorizeRoles("admin", "librarian"),
  (req, res) => {
    db.query(
      `SELECT 
         m.id, m.user_id, u.email, m.plan_type, m.fee_paid,
         m.borrow_limit, m.start_date, m.expiry_date, m.status
       FROM memberships m
       JOIN users u ON u.id = m.user_id
       ORDER BY m.start_date DESC`,
      (err, rows) => {
        if (err) return res.status(500).json({ message: "DB Error" });
        res.json(rows);
      }
    );
  }
);

/* ═══════════════════════════════════════════════════════
   POST /api/plans/admin-assign
   Admin — manually assign membership to a user (no payment)
   Body: { user_id, plan_type }
═══════════════════════════════════════════════════════ */
router.post(
  "/admin-assign",
  verifyToken,
  authorizeRoles("admin"),
  (req, res) => {
    const { user_id, plan_type } = req.body;
    const plan = PLANS[plan_type];
    if (!plan) return res.status(400).json({ message: "Invalid plan type" });

    const startDate = new Date();
    const expiryDate = new Date(startDate);
    expiryDate.setMonth(expiryDate.getMonth() + plan.duration_months);

    db.query(
      `INSERT INTO memberships (user_id, plan_type, fee_paid, borrow_limit, start_date, expiry_date, status)
       VALUES (?, ?, ?, ?, ?, ?, 'active')
       ON DUPLICATE KEY UPDATE
         plan_type = VALUES(plan_type),
         fee_paid = VALUES(fee_paid),
         borrow_limit = VALUES(borrow_limit),
         start_date = VALUES(start_date),
         expiry_date = VALUES(expiry_date),
         status = 'active'`,
      [user_id, plan.plan_type, plan.fee, plan.borrow_limit, startDate, expiryDate],
      (err) => {
        if (err) return res.status(500).json({ message: "DB Error" });
        res.json({ message: `Membership assigned: ${plan_type}`, expiry_date: expiryDate });
      }
    );
  }
);

/* ═══════════════════════════════════════════════════════
   POST /api/plans/renew
   Admin/Librarian — renew a user's membership
   Extends from current expiry if still active, else starts fresh
   Body: { user_id, plan_type }
═══════════════════════════════════════════════════════ */
router.post(
  "/renew",
  verifyToken,
  authorizeRoles("admin", "librarian"),
  (req, res) => {
    const { user_id, plan_type } = req.body;
    const plan = PLANS[plan_type];
    if (!plan) return res.status(400).json({ message: "Invalid plan type" });

    // Fetch current membership to extend from existing expiry if still active
    db.query(
      "SELECT * FROM memberships WHERE user_id = ?",
      [user_id],
      (err, rows) => {
        if (err) return res.status(500).json({ message: "DB Error" });

        const now = new Date();
        const base =
          rows.length && rows[0].status === "active" && new Date(rows[0].expiry_date) > now
            ? new Date(rows[0].expiry_date)  // extend from current expiry
            : now;                            // expired/no membership — start fresh

        const newExpiry = new Date(base);
        newExpiry.setMonth(newExpiry.getMonth() + plan.duration_months);

        db.query(
          `INSERT INTO memberships (user_id, plan_type, fee_paid, borrow_limit, start_date, expiry_date, status)
           VALUES (?, ?, ?, ?, ?, ?, 'active')
           ON DUPLICATE KEY UPDATE
             plan_type    = VALUES(plan_type),
             fee_paid     = VALUES(fee_paid),
             borrow_limit = VALUES(borrow_limit),
             start_date   = VALUES(start_date),
             expiry_date  = VALUES(expiry_date),
             status       = 'active'`,
          [user_id, plan.plan_type, plan.fee, plan.borrow_limit, now, newExpiry],
          (err2) => {
            if (err2) return res.status(500).json({ message: "Renewal failed" });
            res.json({
              message: `Membership renewed: ${plan_type}`,
              expiry_date: newExpiry,
            });
          }
        );
      }
    );
  }
);

module.exports = router;