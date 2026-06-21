const express = require("express");
const router = express.Router();

const db = require("../config/db");
const verifyToken = require("../middleware/verifyToken");
const authorizeRoles = require("../middleware/authorizeRoles");
const { validateMember } = require("../middleware/validators");

/* ================= CREATE MEMBER ================= */

router.post(
  "/add",
  verifyToken,
  authorizeRoles("admin", "librarian"),
  validateMember,
  (req, res) => {
    const { name, email, phone, membership_plan } = req.body;

    db.query(
      "SELECT * FROM membership_plans WHERE id = ?",
      [membership_plan],
      (err, plans) => {
        if (err) return res.status(500).json({ message: "DB Error" });
        if (!plans.length)
          return res.status(400).json({ message: "Invalid membership plan" });

        const plan = plans[0];

        const joinDate = new Date();
        const expiryDate = new Date(joinDate);
        expiryDate.setMonth(expiryDate.getMonth() + plan.duration_months);

        db.query(
          `INSERT INTO members
          (name,email,phone,membership_plan,join_date,expiry_date,status)
          VALUES (?,?,?,?,?,?,?)`,
          [
            name,
            email,
            phone,
            membership_plan,
            joinDate,
            expiryDate,
            "active",
          ],
          (insertErr) => {
            if (insertErr)
              return res.status(500).json({ message: "Create member failed" });

            res.json({ message: "Member created successfully" });
          }
        );
      }
    );
  }
);

/* ================= UPDATE MEMBER ================= */

router.put(
  "/update/:id",
  verifyToken,
  authorizeRoles("admin", "librarian"),
  validateMember,
  (req, res) => {
    const memberId = req.params.id;
    const { name, email, phone, membership_plan, status } = req.body;

    db.query(
      "SELECT * FROM membership_plans WHERE id = ?",
      [membership_plan],
      (err, plans) => {
        if (err) return res.status(500).json({ message: "DB Error" });
        if (!plans.length)
          return res.status(400).json({ message: "Invalid membership plan" });

        const allowedStatus = ["active", "expired", "suspended"];
        const finalStatus = allowedStatus.includes(status)
          ? status
          : "active";

        db.query(
          `UPDATE members
          SET name=?,email=?,phone=?,membership_plan=?,status=?
          WHERE id=?`,
          [name, email, phone, membership_plan, finalStatus, memberId],
          (updateErr) => {
            if (updateErr)
              return res.status(500).json({ message: "Update member failed" });

            res.json({ message: "Member updated successfully" });
          }
        );
      }
    );
  }
);

/* ================= DELETE MEMBER ================= */

router.delete(
  "/delete/:id",
  verifyToken,
  authorizeRoles("admin"),
  (req, res) => {
    const memberId = req.params.id;

    db.query(
      "DELETE FROM members WHERE id = ?",
      [memberId],
      (err) => {
        if (err) return res.status(500).json({ message: "Delete failed" });
        res.json({ message: "Member deleted successfully" });
      }
    );
  }
);

/* ================= LIST MEMBERS ================= */

router.get("/", verifyToken, authorizeRoles("admin", "librarian"), (req, res) => {
  const query = `
    SELECT
      members.*,
      membership_plans.plan_name,
      membership_plans.borrow_limit,
      membership_plans.duration_months
    FROM members
    LEFT JOIN membership_plans
      ON membership_plans.id = members.membership_plan
    ORDER BY members.join_date DESC
  `;

  db.query(query, (err, result) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    res.json(result);
  });
});

/* ================= GET SINGLE MEMBER ================= */

router.get(
  "/:id",
  verifyToken,
  authorizeRoles("admin", "librarian"),
  (req, res) => {
    const memberId = req.params.id;

    const query = `
      SELECT
        members.*,
        membership_plans.plan_name,
        membership_plans.borrow_limit,
        membership_plans.duration_months
      FROM members
      LEFT JOIN membership_plans
        ON membership_plans.id = members.membership_plan
      WHERE members.id = ?
    `;

    db.query(query, [memberId], (err, result) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      if (!result.length)
        return res.status(404).json({ message: "Member not found" });

      res.json(result[0]);
    });
  }
);

/* ================= MEMBER BORROW HISTORY ================= */

router.get(
  "/:id/history",
  verifyToken,
  authorizeRoles("admin", "librarian"),
  (req, res) => {
    const memberId = req.params.id;

    const query = `
      SELECT
        issue_records.id,
        books.title AS book_title,
        issue_records.issue_date,
        issue_records.due_date,
        issue_records.return_date,
        issue_records.penalty_amount,
        issue_records.status
      FROM issue_records
      JOIN books ON books.id = issue_records.book_id
      WHERE issue_records.member_id = ?
      ORDER BY issue_records.issue_date DESC
    `;

    db.query(query, [memberId], (err, result) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json(result);
    });
  }
);

module.exports = router;

