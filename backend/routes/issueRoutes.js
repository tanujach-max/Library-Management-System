// backend/routes/issueRoutes.js
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const verifyToken = require("../middleware/verifyToken");
const authorizeRoles = require("../middleware/authorizeRoles");

/* ─────────────────────────────────────────────────────────────────
   HELPER: Get fine per day from settings (fallback = 5)
───────────────────────────────────────────────────────────────── */
const getPenaltyPerDay = (callback) => {
  db.query(
    "SELECT fine_per_day FROM penalty_settings LIMIT 1",
    (err, rows) => {
      if (err || !rows.length) return callback(null, 5); // default ₹5/day
      callback(null, rows[0].fine_per_day);
    }
  );
};

/* ═══════════════════════════════════════════════════════════════
   POST /api/issues/borrow-request
   Librarian creates a borrow request on behalf of a member
   Body: { member_id, book_id }
═══════════════════════════════════════════════════════════════ */
router.post(
  "/borrow-request",
  verifyToken,
  authorizeRoles("librarian", "admin"),
  (req, res) => {
    const { member_id, book_id } = req.body;
    const requested_by = req.user.id;

    if (!member_id || !book_id)
      return res.status(400).json({ message: "member_id and book_id are required" });

    db.query(
      `SELECT m.*, p.borrow_limit
       FROM members m
       LEFT JOIN membership_plans p ON p.id = m.membership_plan
       WHERE m.id = ?`,
      [member_id],
      (err, members) => {
        if (err) return res.status(500).json({ message: "DB Error" });
        if (!members.length)
          return res.status(404).json({ message: "Member not found" });

        const member = members[0];

        if (member.status !== "active")
          return res.status(400).json({ message: "Member is not active" });

        if (new Date(member.expiry_date) < new Date())
          return res.status(400).json({ message: "Member's membership has expired" });

        db.query(
          "SELECT * FROM books WHERE id = ?",
          [book_id],
          (bookErr, books) => {
            if (bookErr) return res.status(500).json({ message: "DB Error" });
            if (!books.length)
              return res.status(404).json({ message: "Book not found" });

            if (books[0].available_copies <= 0)
              return res.status(400).json({ message: "No copies available for this book" });

            db.query(
              `SELECT * FROM borrow_requests 
               WHERE member_id = ? AND book_id = ? AND status = 'pending'`,
              [member_id, book_id],
              (dupErr, dups) => {
                if (dupErr) return res.status(500).json({ message: "DB Error" });
                if (dups.length)
                  return res.status(400).json({
                    message: "A pending borrow request already exists for this member and book",
                  });

                db.query(
                  `INSERT INTO borrow_requests (member_id, book_id, status, requested_by, request_date)
                   VALUES (?, ?, 'pending', ?, NOW())`,
                  [member_id, book_id, requested_by],
                  (insertErr) => {
                    if (insertErr) {
                      console.error("Insert borrow request error:", insertErr);
                      return res.status(500).json({ message: "Failed to create borrow request" });
                    }
                    res.status(201).json({
                      message: `Borrow request created for "${books[0].title}"`,
                    });
                  }
                );
              }
            );
          }
        );
      }
    );
  }
);

/* ═══════════════════════════════════════════════════════════════
   GET /api/issues/borrow-requests
   Get all borrow requests, optional ?status=pending|approved|rejected
═══════════════════════════════════════════════════════════════ */
router.get(
  "/borrow-requests",
  verifyToken,
  authorizeRoles("librarian", "admin"),
  (req, res) => {
    const { status } = req.query;

    let query = `
      SELECT
        br.id AS request_id,
        br.status,
        br.request_date,
        m.id AS member_id,
        m.name AS member_name,
        m.email AS member_email,
        b.id AS book_id,
        b.title AS book_title,
        b.author,
        b.available_copies,
        u.email AS requested_by_email
      FROM borrow_requests br
      JOIN members m ON br.member_id = m.id
      JOIN books b ON br.book_id = b.id
      LEFT JOIN users u ON br.requested_by = u.id
    `;

    const params = [];
    if (status) {
      query += " WHERE br.status = ?";
      params.push(status);
    }

    query += " ORDER BY br.request_date DESC";

    db.query(query, params, (err, rows) => {
      if (err) {
        console.error("Fetch borrow requests error:", err);
        return res.status(500).json({ message: "DB Error" });
      }
      res.json(rows);
    });
  }
);

/* ═══════════════════════════════════════════════════════════════
   PUT /api/issues/borrow-requests/:requestId/approve
   Approve → auto-creates issue record
═══════════════════════════════════════════════════════════════ */
router.put(
  "/borrow-requests/:requestId/approve",
  verifyToken,
  authorizeRoles("librarian", "admin"),
  (req, res) => {
    const { requestId } = req.params;

    db.query(
      "SELECT * FROM borrow_requests WHERE id = ?",
      [requestId],
      (err, rows) => {
        if (err) return res.status(500).json({ message: "DB Error" });
        if (!rows.length)
          return res.status(404).json({ message: "Borrow request not found" });

        const request = rows[0];

        if (request.status !== "pending")
          return res.status(400).json({ message: `Request is already ${request.status}` });

        db.query(
          `SELECT m.*, p.borrow_limit
           FROM members m
           LEFT JOIN membership_plans p ON p.id = m.membership_plan
           WHERE m.id = ?`,
          [request.member_id],
          (mErr, members) => {
            if (mErr) return res.status(500).json({ message: "DB Error" });
            if (!members.length)
              return res.status(404).json({ message: "Member not found" });

            const member = members[0];
            const borrowLimit = member.borrow_limit || 3;

            if (member.status !== "active")
              return res.status(400).json({ message: "Member is no longer active" });

            db.query(
              "SELECT COUNT(*) AS activeCount FROM issue_records WHERE member_id = ? AND status = 'issued'",
              [request.member_id],
              (cErr, cRows) => {
                if (cErr) return res.status(500).json({ message: "DB Error" });

                if (cRows[0].activeCount >= borrowLimit)
                  return res.status(400).json({ message: "Member has reached their borrow limit" });

                db.query(
                  "SELECT * FROM books WHERE id = ?",
                  [request.book_id],
                  (bErr, books) => {
                    if (bErr) return res.status(500).json({ message: "DB Error" });
                    if (!books.length || books[0].available_copies <= 0)
                      return res.status(400).json({ message: "Book is no longer available" });

                    const issueDate = new Date();
                    const dueDate = new Date(issueDate);
                    dueDate.setDate(dueDate.getDate() + 7);

                    db.query(
                      `INSERT INTO issue_records
                       (member_id, book_id, issue_date, due_date, status, penalty_amount)
                       VALUES (?, ?, ?, ?, 'issued', 0)`,
                      [request.member_id, request.book_id, issueDate, dueDate],
                      (insertErr) => {
                        if (insertErr) {
                          console.error("Issue record insert error:", insertErr);
                          return res.status(500).json({ message: "Failed to create issue record" });
                        }

                        db.query(
                          "UPDATE borrow_requests SET status = 'approved' WHERE id = ?",
                          [requestId]
                        );

                        db.query(
                          "UPDATE books SET available_copies = available_copies - 1 WHERE id = ?",
                          [request.book_id]
                        );

                        res.json({
                          message: "Borrow request approved. Book issued successfully.",
                          due_date: dueDate,
                        });
                      }
                    );
                  }
                );
              }
            );
          }
        );
      }
    );
  }
);

/* ═══════════════════════════════════════════════════════════════
   PUT /api/issues/borrow-requests/:requestId/reject
═══════════════════════════════════════════════════════════════ */
router.put(
  "/borrow-requests/:requestId/reject",
  verifyToken,
  authorizeRoles("librarian", "admin"),
  (req, res) => {
    const { requestId } = req.params;

    db.query(
      "SELECT * FROM borrow_requests WHERE id = ?",
      [requestId],
      (err, rows) => {
        if (err) return res.status(500).json({ message: "DB Error" });
        if (!rows.length)
          return res.status(404).json({ message: "Borrow request not found" });

        if (rows[0].status !== "pending")
          return res.status(400).json({ message: `Request is already ${rows[0].status}` });

        db.query(
          "UPDATE borrow_requests SET status = 'rejected' WHERE id = ?",
          [requestId],
          (updateErr) => {
            if (updateErr) return res.status(500).json({ message: "DB Error" });
            res.json({ message: "Borrow request rejected." });
          }
        );
      }
    );
  }
);

/* ═══════════════════════════════════════════════════════════════
   GET /api/issues/all-borrows
   Librarian/Admin: all issue records with member + book details
   Used by LibrarianPanel "Currently Borrowed Books" table
═══════════════════════════════════════════════════════════════ */
router.get(
  "/all-borrows",
  verifyToken,
  authorizeRoles("librarian", "admin"),
  (req, res) => {
    const query = `
      SELECT
        ir.id,
        m.name        AS member_name,
        m.email       AS member_email,
        b.title       AS book_title,
        b.author,
        ir.issue_date,
        ir.due_date,
        ir.return_date,
        ir.penalty_amount,
        ir.status
      FROM issue_records ir
      JOIN members m ON m.id = ir.member_id
      JOIN books   b ON b.id = ir.book_id
      ORDER BY ir.issue_date DESC
    `;
    db.query(query, (err, rows) => {
      if (err) {
        console.error("all-borrows error:", err);
        return res.status(500).json({ message: "DB Error" });
      }
      res.json(rows);
    });
  }
);

/* ═══════════════════════════════════════════════════════════════
   GET /api/issues/my-borrows
   User: their own borrow history via linked member record
   Used by MyBorrows.js page
═══════════════════════════════════════════════════════════════ */
router.get(
  "/my-borrows",
  verifyToken,
  (req, res) => {
    const userId = req.user.id;

    // Find the member record linked to this user account
    db.query(
      "SELECT id FROM members WHERE user_id = ? LIMIT 1",
      [userId],
      (err, memberRows) => {
        if (err) return res.status(500).json({ message: "DB Error" });
        if (!memberRows.length)
          return res.status(404).json({
            message: "No member record found for your account. Contact the librarian.",
          });

        const memberId = memberRows[0].id;

        const query = `
          SELECT
            ir.id,
            b.title       AS book_title,
            b.author,
            ir.issue_date,
            ir.due_date,
            ir.return_date,
            ir.penalty_amount,
            ir.status
          FROM issue_records ir
          JOIN books b ON b.id = ir.book_id
          WHERE ir.member_id = ?
          ORDER BY ir.issue_date DESC
        `;

        db.query(query, [memberId], (qErr, rows) => {
          if (qErr) return res.status(500).json({ message: "DB Error" });
          res.json(rows);
        });
      }
    );
  }
);

/* ═══════════════════════════════════════════════════════════════
   POST /api/issues/issue-book
   Direct issue (admin override, skips request flow)
═══════════════════════════════════════════════════════════════ */
router.post(
  "/issue-book",
  verifyToken,
  authorizeRoles("librarian", "admin"),
  (req, res) => {
    const { member_id, book_id } = req.body;

    if (!member_id || !book_id)
      return res.status(400).json({ message: "member_id and book_id are required" });

    db.query(
      `SELECT m.*, p.borrow_limit
       FROM members m
       LEFT JOIN membership_plans p ON p.id = m.membership_plan
       WHERE m.id = ?`,
      [member_id],
      (err, members) => {
        if (err) return res.status(500).json({ message: "DB Error" });
        if (!members.length)
          return res.status(404).json({ message: "Member not found" });

        const member = members[0];

        if (member.status !== "active")
          return res.status(400).json({ message: "Member is not active" });

        if (new Date(member.expiry_date) < new Date())
          return res.status(400).json({ message: "Membership has expired" });

        const borrowLimit = member.borrow_limit || 3;

        db.query(
          "SELECT COUNT(*) AS activeCount FROM issue_records WHERE member_id = ? AND status = 'issued'",
          [member_id],
          (cntErr, cntRows) => {
            if (cntErr) return res.status(500).json({ message: "DB Error" });

            if (cntRows[0].activeCount >= borrowLimit)
              return res.status(400).json({ message: "Borrow limit reached for this member" });

            db.query(
              "SELECT available_copies FROM books WHERE id = ?",
              [book_id],
              (bookErr, books) => {
                if (bookErr) return res.status(500).json({ message: "DB Error" });
                if (!books.length)
                  return res.status(404).json({ message: "Book not found" });
                if (books[0].available_copies <= 0)
                  return res.status(400).json({ message: "No copies available" });

                const issueDate = new Date();
                const dueDate = new Date(issueDate);
                dueDate.setDate(dueDate.getDate() + 7);

                db.query(
                  `INSERT INTO issue_records (member_id, book_id, issue_date, due_date, status, penalty_amount)
                   VALUES (?, ?, ?, ?, 'issued', 0)`,
                  [member_id, book_id, issueDate, dueDate],
                  (insertErr) => {
                    if (insertErr) return res.status(500).json({ message: "Issue failed" });

                    db.query(
                      "UPDATE books SET available_copies = available_copies - 1 WHERE id = ?",
                      [book_id]
                    );

                    res.json({ message: "Book issued successfully", due_date: dueDate });
                  }
                );
              }
            );
          }
        );
      }
    );
  }
);

/* ═══════════════════════════════════════════════════════════════
   POST /api/issues/return-book
═══════════════════════════════════════════════════════════════ */
router.post(
  "/return-book",
  verifyToken,
  authorizeRoles("librarian", "admin"),
  (req, res) => {
    const { issue_id, member_id, book_id } = req.body;

    if (!issue_id && (!member_id || !book_id))
      return res.status(400).json({ message: "Provide issue_id or both member_id and book_id" });

    const whereClause = issue_id
      ? "id = ?"
      : "member_id = ? AND book_id = ? AND status = 'issued'";
    const params = issue_id ? [issue_id] : [member_id, book_id];

    db.query(
      `SELECT * FROM issue_records WHERE ${whereClause} LIMIT 1`,
      params,
      (err, rows) => {
        if (err) return res.status(500).json({ message: "DB Error" });
        if (!rows.length)
          return res.status(404).json({ message: "Active issue record not found" });

        const record = rows[0];

        getPenaltyPerDay((penaltyErr, finePerDay) => {
          if (penaltyErr) return res.status(500).json({ message: "DB Error" });

          const now = new Date();
          const due = new Date(record.due_date);
          const daysLate = Math.max(
            Math.ceil((now - due) / (1000 * 60 * 60 * 24)),
            0
          );
          const penalty = daysLate * finePerDay;

          db.query(
            `UPDATE issue_records
             SET status = 'returned', return_date = NOW(), penalty_amount = ?
             WHERE id = ?`,
            [penalty, record.id],
            (updateErr) => {
              if (updateErr) return res.status(500).json({ message: "Return failed" });

              db.query(
                "UPDATE books SET available_copies = available_copies + 1 WHERE id = ?",
                [record.book_id]
              );

              res.json({
                message: "Book returned successfully",
                penalty_amount: penalty,
                fine_message:
                  penalty > 0
                    ? `Late fine: ₹${penalty} (${daysLate} day${daysLate > 1 ? "s" : ""} overdue)`
                    : "Returned on time. No fine.",
              });
            }
          );
        });
      }
    );
  }
);

/* ═══════════════════════════════════════════════════════════════
   GET /api/issues/borrow-history/:memberId
   Admin/Librarian: full history for a specific member
═══════════════════════════════════════════════════════════════ */
router.get(
  "/borrow-history/:memberId",
  verifyToken,
  authorizeRoles("admin", "librarian"),
  (req, res) => {
    const memberId = req.params.memberId;

    const query = `
      SELECT
        ir.id,
        b.title AS book_title,
        ir.issue_date,
        ir.due_date,
        ir.return_date,
        ir.penalty_amount,
        ir.status
      FROM issue_records ir
      JOIN books b ON b.id = ir.book_id
      WHERE ir.member_id = ?
      ORDER BY ir.issue_date DESC
    `;

    db.query(query, [memberId], (err, result) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json(result);
    });
  }
);

module.exports = router;