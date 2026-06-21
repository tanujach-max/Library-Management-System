// backend/routes/bookRoutes.js
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const verifyToken = require("../middleware/verifyToken");
const authorizeRoles = require("../middleware/authorizeRoles");
const { validateBook, validatePenaltySettings } = require("../middleware/validators");
const {
  sendBorrowApproved,
  sendBorrowRejected,
  sendReturnConfirmation,
  sendRenewalConfirmation,
  sendDueDateChanged,
  sendBorrowRequested,
  sendReturnRequested,
  sendRenewalAlert,
} = require("../emailService");

const getFinePerDayExpression = () => "(SELECT fine_per_day FROM penalty_settings LIMIT 1)";

router.get("/", verifyToken, (req, res) => {
  const { title, author, genre, publisher, availability, language } = req.query;
  const conditions = [];
  const params = [];
  if (title)     { conditions.push("title LIKE ?");     params.push(`%${title}%`); }
  if (author)    { conditions.push("author LIKE ?");    params.push(`%${author}%`); }
  if (genre)     { conditions.push("genre LIKE ?");     params.push(`%${genre}%`); }
  if (publisher) { conditions.push("publisher LIKE ?"); params.push(`%${publisher}%`); }
  if (language)  { conditions.push("language LIKE ?");  params.push(`%${language}%`); }
  if (availability === "available")        conditions.push("available_copies > 0");
  else if (availability === "unavailable") conditions.push("available_copies = 0");
  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  db.query(`SELECT * FROM books ${whereClause}`, params, (err, result) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    res.json(result);
  });
});

router.post("/add", verifyToken, authorizeRoles("admin", "librarian"), validateBook, (req, res) => {
  const { title, author, category, total_copies, image_url, publisher, publication_year, isbn, language, genre } = req.body;
  db.query(
    `INSERT INTO books (title,author,category,total_copies,available_copies,image_url,publisher,publication_year,isbn,language,genre) VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
    [title, author, category, total_copies, total_copies, image_url||null, publisher||null, publication_year||null, isbn||null, language||null, genre||null],
    (err) => {
      if (err) return res.status(500).json({ message: "Add failed", detail: err.message });
      res.json({ message: "Book added successfully" });
    }
  );
});

router.put("/update/:id", verifyToken, authorizeRoles("admin", "librarian"), validateBook, (req, res) => {
  const { title, author, category, total_copies, image_url, publisher, publication_year, isbn, language, genre } = req.body;
  db.query(
    `UPDATE books SET title=?,author=?,category=?,total_copies=?,image_url=?,publisher=?,publication_year=?,isbn=?,language=?,genre=? WHERE id=?`,
    [title, author, category, total_copies, image_url||null, publisher||null, publication_year||null, isbn||null, language||null, genre||null, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ message: "Update failed" });
      res.json({ message: "Book updated successfully" });
    }
  );
});

router.delete("/delete/:id", verifyToken, authorizeRoles("admin"), (req, res) => {
  db.query("DELETE FROM books WHERE id=?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ message: "Delete failed" });
    res.json({ message: "Book deleted" });
  });
});

/* USER: REQUEST BORROW */
router.post("/user-borrow-request", verifyToken, authorizeRoles("user"), (req, res) => {
  const userId = req.user.id;
  const { book_id } = req.body;
  if (!book_id) return res.status(400).json({ message: "book_id is required" });

  db.query("SELECT * FROM books WHERE id = ?", [book_id], (err, books) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    if (!books.length) return res.status(404).json({ message: "Book not found" });
    if (books[0].available_copies <= 0)
      return res.status(400).json({ message: "No copies available right now" });

    db.query(
      "SELECT * FROM borrow_requests WHERE user_id = ? AND book_id = ? AND status = 'pending'",
      [userId, book_id],
      (dupErr, dups) => {
        if (dupErr) return res.status(500).json({ message: "DB Error" });
        if (dups.length)
          return res.status(400).json({ message: "You already have a pending request for this book" });

        db.query(
          "SELECT * FROM borrow_records WHERE user_id = ? AND book_id = ? AND status = 'borrowed'",
          [userId, book_id],
          (brErr, borrowed) => {
            if (brErr) return res.status(500).json({ message: "DB Error" });
            if (borrowed.length)
              return res.status(400).json({ message: "You already have this book borrowed" });

            db.query(
              "INSERT INTO borrow_requests (user_id, book_id, status) VALUES (?, ?, 'pending')",
              [userId, book_id],
              (insertErr) => {
                if (insertErr) return res.status(500).json({ message: "Could not create request" });

                // NEW: Email all librarians/admins about the new borrow request
                db.query("SELECT id, email FROM users WHERE role IN ('admin', 'librarian')", (sErr, staff) => {
                  if (!sErr && staff.length) {
                    db.query("SELECT email FROM users WHERE id = ?", [userId], (uErr, uRows) => {
                      if (!uErr && uRows.length) {
                        staff.forEach((s) => sendBorrowRequested(s.email, uRows[0].email, books[0].title));
                      }
                    });
                  }
                });

                res.status(201).json({
                  message: `Request sent for "${books[0].title}". A librarian will approve it soon.`,
                });
              }
            );
          }
        );
      }
    );
  });
});

router.post("/borrow-request", verifyToken, authorizeRoles("librarian", "admin"), (req, res) => {
  const { user_id, book_id } = req.body;
  if (!user_id || !book_id)
    return res.status(400).json({ message: "user_id and book_id are required" });

  db.query("SELECT * FROM users WHERE id = ? AND role = 'user'", [user_id], (err, users) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    if (!users.length) return res.status(404).json({ message: "User not found" });

    db.query("SELECT * FROM books WHERE id = ?", [book_id], (bookErr, books) => {
      if (bookErr) return res.status(500).json({ message: "DB Error" });
      if (!books.length) return res.status(404).json({ message: "Book not found" });
      if (books[0].available_copies <= 0)
        return res.status(400).json({ message: "No copies available" });

      db.query(
        "SELECT * FROM borrow_requests WHERE user_id = ? AND book_id = ? AND status = 'pending'",
        [user_id, book_id],
        (dupErr, dups) => {
          if (dupErr) return res.status(500).json({ message: "DB Error" });
          if (dups.length)
            return res.status(400).json({ message: "A pending request already exists" });

          db.query(
            "INSERT INTO borrow_requests (user_id, book_id, status) VALUES (?, ?, 'pending')",
            [user_id, book_id],
            (insertErr) => {
              if (insertErr) return res.status(500).json({ message: "Request failed" });
              res.status(201).json({ message: `Borrow request created for "${books[0].title}"` });
            }
          );
        }
      );
    });
  });
});

router.get("/borrow-requests", verifyToken, authorizeRoles("librarian", "admin"), (req, res) => {
  const status = req.query.status || "pending";
  db.query(
    `SELECT br.id, br.user_id, br.book_id, br.status, br.request_date,
       u.email AS user_email, b.title AS book_title, b.author, b.available_copies
     FROM borrow_requests br
     JOIN users u ON u.id = br.user_id
     JOIN books b ON b.id = br.book_id
     WHERE br.status = ?
     ORDER BY br.request_date DESC`,
    [status],
    (err, results) => {
      if (err) return res.status(500).json({ message: "DB Error", detail: err.message });
      res.json(results);
    }
  );
});

router.post("/approve-request/:id", verifyToken, authorizeRoles("librarian", "admin"), (req, res) => {
  const requestId = req.params.id;

  db.query("SELECT * FROM borrow_requests WHERE id = ?", [requestId], (err, result) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    if (!result.length) return res.status(404).json({ message: "Request not found" });

    const request = result[0];
    if (request.status !== "pending")
      return res.status(400).json({ message: `Request is already ${request.status}` });

    db.query("SELECT available_copies, title FROM books WHERE id = ?", [request.book_id], (bookErr, bookResult) => {
      if (bookErr) return res.status(500).json({ message: "DB Error" });
      if (!bookResult.length) return res.status(404).json({ message: "Book not found" });
      if (bookResult[0].available_copies <= 0)
        return res.status(400).json({ message: "No copies available — cannot approve" });

      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 14);

      db.query(
        "INSERT INTO borrow_records (user_id, book_id, borrow_date, due_date, status) VALUES (?, ?, NOW(), ?, 'borrowed')",
        [request.user_id, request.book_id, dueDate],
        (insertErr) => {
          if (insertErr) return res.status(500).json({ message: "Failed to create borrow record", detail: insertErr.message });

          db.query(
            "UPDATE books SET available_copies = available_copies - 1 WHERE id = ? AND available_copies > 0",
            [request.book_id],
            (decrementErr, decrementResult) => {
              if (decrementErr) return res.status(500).json({ message: "Failed to update book count" });
              if (decrementResult.affectedRows === 0)
                return res.status(400).json({ message: "Book count could not be decremented" });

              db.query("UPDATE borrow_requests SET status = 'approved' WHERE id = ?", [requestId], (approveErr) => {
                if (approveErr) console.error("Approve status update error:", approveErr);

                db.query(
                  "INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'general', 'Borrow Request Approved', ?)",
                  [request.user_id, `Your request for "${bookResult[0].title}" has been approved! Due date: ${dueDate.toLocaleDateString()}.`]
                );

                db.query("SELECT email, email_notify FROM users WHERE id = ?", [request.user_id], (uErr, uRows) => {
                  if (!uErr && uRows.length && uRows[0].email_notify) {
                    sendBorrowApproved(uRows[0].email, bookResult[0].title, dueDate);
                  }
                });

                res.json({ message: "Borrow request approved successfully", due_date: dueDate, book_title: bookResult[0].title });
              });
            }
          );
        }
      );
    });
  });
});

router.post("/reject-request/:id", verifyToken, authorizeRoles("librarian", "admin"), (req, res) => {
  db.query(
    "SELECT br.*, b.title, u.id AS uid, u.email, u.email_notify FROM borrow_requests br JOIN books b ON b.id = br.book_id JOIN users u ON u.id = br.user_id WHERE br.id = ?",
    [req.params.id],
    (fetchErr, rows) => {
      if (fetchErr) return res.status(500).json({ message: "DB Error" });
      if (!rows.length) return res.status(404).json({ message: "Request not found" });

      db.query("UPDATE borrow_requests SET status = 'rejected' WHERE id = ?", [req.params.id], (err) => {
        if (err) return res.status(500).json({ message: "Reject failed" });

        db.query(
          "INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'general', 'Borrow Request Rejected', ?)",
          [rows[0].uid, `Your request for "${rows[0].title}" was not approved. Please contact the librarian.`]
        );

        if (rows[0].email_notify) sendBorrowRejected(rows[0].email, rows[0].title);

        res.json({ message: "Request rejected" });
      });
    }
  );
});

router.post("/issue-book", verifyToken, authorizeRoles("librarian", "admin"), (req, res) => {
  const { user_id, book_id } = req.body;

  db.query("SELECT available_copies, title FROM books WHERE id = ?", [book_id], (err, result) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    if (!result.length) return res.status(404).json({ message: "Book not found" });
    if (result[0].available_copies <= 0)
      return res.status(400).json({ message: "Book not available" });

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    db.query(
      "INSERT INTO borrow_records (user_id, book_id, borrow_date, due_date, status) VALUES (?, ?, NOW(), ?, 'borrowed')",
      [user_id, book_id, dueDate],
      (insertErr) => {
        if (insertErr) return res.status(500).json({ message: "Issue failed" });

        db.query(
          "UPDATE books SET available_copies = available_copies - 1 WHERE id = ? AND available_copies > 0",
          [book_id],
          (decErr, decResult) => {
            if (decErr) return res.status(500).json({ message: "Count update failed" });
            if (decResult.affectedRows === 0)
              return res.status(400).json({ message: "Book count could not be updated" });

            db.query("SELECT email, email_notify FROM users WHERE id = ?", [user_id], (uErr, uRows) => {
              if (!uErr && uRows.length && uRows[0].email_notify) {
                sendBorrowApproved(uRows[0].email, result[0].title, dueDate);
              }
            });

            res.json({ message: "Book issued successfully", due_date: dueDate });
          }
        );
      }
    );
  });
});

router.get("/librarian-borrows", verifyToken, authorizeRoles("librarian", "admin"), (req, res) => {
  const fineExpr = getFinePerDayExpression();
  db.query(
    `SELECT br.id, u.email, b.title, br.borrow_date, br.due_date, br.return_date, br.status,
            GREATEST(DATEDIFF(NOW(), br.due_date), 0) * ${fineExpr} AS fine
     FROM borrow_records br
     JOIN users u ON u.id = br.user_id
     JOIN books b ON b.id = br.book_id
     ORDER BY br.borrow_date DESC`,
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json(result);
    }
  );
});

router.post("/return-book", verifyToken, authorizeRoles("librarian", "admin"), (req, res) => {
  const { borrow_id, damage_level = "none" } = req.body;
  const validDamageLevels = ["none", "minor", "medium", "major"];
  if (!validDamageLevels.includes(damage_level))
    return res.status(400).json({ message: "Invalid damage level" });

  const damageFines = { none: 0, minor: 50, medium: 150, major: 500 };
  const damageFine = damageFines[damage_level];

  if (!borrow_id) return res.status(400).json({ message: "borrow_id is required" });

  db.query(
    "SELECT br.*, b.title FROM borrow_records br JOIN books b ON b.id = br.book_id WHERE br.id = ? AND br.status = 'borrowed'",
    [borrow_id],
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      if (!rows.length) return res.status(404).json({ message: "Active borrow record not found" });

      const record = rows[0];

      db.query("SELECT fine_per_day FROM penalty_settings LIMIT 1", (fErr, fRows) => {
        const finePerDay = (!fErr && fRows.length) ? fRows[0].fine_per_day : 5;
        const now = new Date();
        const due = new Date(record.due_date);
        const daysLate = Math.max(Math.ceil((now - due) / (1000 * 60 * 60 * 24)), 0);
        const overdueFine = daysLate * finePerDay;
        const totalFine = overdueFine + damageFine;

        db.query(
          "UPDATE borrow_records SET status='returned', return_date=NOW(), damage_level=?, damage_fine=? WHERE id=?",
          [damage_level, damageFine, borrow_id],
          (updateErr) => {
            if (updateErr) return res.status(500).json({ message: "Return failed" });

            db.query("UPDATE books SET available_copies = available_copies + 1 WHERE id = ?", [record.book_id], (incErr) => {
              if (incErr) console.error("Increment error:", incErr);
            });

            const fineMsg = totalFine > 0
              ? ` Fine applied: Rs.${totalFine} (Overdue: Rs.${overdueFine}, Damage: Rs.${damageFine}).`
              : " No fines — returned on time!";

            db.query(
              "INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'general', 'Book Returned', ?)",
              [record.user_id, `"${record.title}" returned successfully.${fineMsg}`]
            );

            db.query("SELECT email, email_notify FROM users WHERE id = ?", [record.user_id], (uErr, uRows) => {
              if (!uErr && uRows.length && uRows[0].email_notify) {
                sendReturnConfirmation(uRows[0].email, record.title, totalFine);
              }
            });

            res.json({
              message: "Book returned successfully",
              overdue_fine: overdueFine,
              damage_level,
              damage_fine: damageFine,
              total_fine: totalFine,
              fine_breakdown: totalFine > 0
                ? `Overdue: Rs.${overdueFine} + Damage (${damage_level}): Rs.${damageFine} = Total: Rs.${totalFine}`
                : "No fines. Book returned on time in good condition.",
            });
          }
        );
      });
    }
  );
});

router.post("/renew/:borrow_id", verifyToken, (req, res) => {
  const borrowId = req.params.borrow_id;
  const userId = req.user.id;

  db.query(
    "SELECT br.*, b.title FROM borrow_records br JOIN books b ON b.id = br.book_id WHERE br.id = ? AND br.status = 'borrowed'",
    [borrowId],
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      if (!rows.length) return res.status(404).json({ message: "Active borrow not found" });

      const record = rows[0];

      if (req.user.role === "user" && record.user_id !== userId)
        return res.status(403).json({ message: "Not authorized" });

      if ((record.renewal_count || 0) >= 2)
        return res.status(400).json({ message: "Maximum renewals reached (2 allowed)" });

      if (new Date() > new Date(record.due_date))
        return res.status(400).json({ message: "Cannot renew — book is already overdue. Please return it first." });

      const newDueDate = new Date(record.due_date);
      newDueDate.setDate(newDueDate.getDate() + 7);

      db.query(
        "UPDATE borrow_records SET due_date = ?, renewal_count = renewal_count + 1, renewed = 1 WHERE id = ?",
        [newDueDate, borrowId],
        (updateErr) => {
          if (updateErr) return res.status(500).json({ message: "Renewal failed" });

          const newDueDateStr = newDueDate.toLocaleDateString();
          const renewalsUsed = (record.renewal_count || 0) + 1;
          const renewalsLeft = 2 - renewalsUsed;

          db.query(
            "INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'renewal', 'Book Renewed', ?)",
            [record.user_id, `"${record.title}" renewed. New due date: ${newDueDateStr}. Renewals remaining: ${renewalsLeft}.`]
          );

          db.query("SELECT email, email_notify FROM users WHERE id = ?", [record.user_id], (uErr, uRows) => {
            if (!uErr && uRows.length && uRows[0].email_notify) {
              sendRenewalConfirmation(uRows[0].email, record.title, newDueDate, renewalsLeft);
            }
          });

          // In-app + NEW email to all admins/librarians
          db.query("SELECT id, email FROM users WHERE role IN ('admin', 'librarian')", (sErr, staff) => {
            if (!sErr && staff.length) {
              db.query("SELECT email FROM users WHERE id = ?", [record.user_id], (uErr2, uRows2) => {
                const userEmail = (!uErr2 && uRows2.length) ? uRows2[0].email : "Unknown";
                staff.forEach((s) => {
                  db.query(
                    "INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'renewal', 'Book Renewal Alert', ?)",
                    [s.id, `"${record.title}" renewed. New due date: ${newDueDateStr}. Renewals used: ${renewalsUsed}/2.`]
                  );
                  sendRenewalAlert(s.email, userEmail, record.title, newDueDate, renewalsUsed);
                });
              });
            }
          });

          res.json({ message: "Book renewed successfully", new_due_date: newDueDate, renewals_remaining: renewalsLeft });
        }
      );
    }
  );
});

router.post("/change-due-date/:borrow_id", verifyToken, authorizeRoles("admin", "librarian"), (req, res) => {
  const { new_due_date, reason } = req.body;
  if (!new_due_date) return res.status(400).json({ message: "new_due_date is required (YYYY-MM-DD)" });

  const newDate = new Date(new_due_date);
  if (isNaN(newDate.getTime())) return res.status(400).json({ message: "Invalid date format" });

  db.query(
    `SELECT br.*, b.title AS book_title, u.email AS user_email, u.email_notify, u.id AS uid
     FROM borrow_records br
     JOIN books b ON b.id = br.book_id
     JOIN users u ON u.id = br.user_id
     WHERE br.id = ? AND br.status = 'borrowed'`,
    [req.params.borrow_id],
    (err, rows) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      if (!rows.length) return res.status(404).json({ message: "Active borrow record not found" });

      const record = rows[0];
      const oldDueDateStr = new Date(record.due_date).toLocaleDateString();
      const newDueDateStr = newDate.toLocaleDateString();
      const noteReason = reason ? ` Reason: ${reason}` : "";

      db.query("UPDATE borrow_records SET due_date = ? WHERE id = ?", [newDate, req.params.borrow_id], (updateErr) => {
        if (updateErr) return res.status(500).json({ message: "Update failed" });

        db.query(
          "INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'general', 'Due Date Changed', ?)",
          [record.uid, `Due date for "${record.book_title}" changed from ${oldDueDateStr} to ${newDueDateStr}.${noteReason}`]
        );

        if (record.email_notify) {
          sendDueDateChanged(record.user_email, record.book_title, record.due_date, newDate, reason);
        }

        res.json({ message: "Due date updated successfully", old_due_date: record.due_date, new_due_date: newDate });
      });
    }
  );
});

router.get("/my-borrows", verifyToken, (req, res) => {
  const fineExpr = getFinePerDayExpression();
  db.query(
    `SELECT br.id, b.title, b.author, b.category, b.image_url,
            br.borrow_date, br.due_date, br.return_date, br.status,
            br.renewal_count,
            GREATEST(DATEDIFF(NOW(), due_date), 0) * ${fineExpr} AS fine
     FROM borrow_records br
     JOIN books b ON b.id = br.book_id
     WHERE br.user_id = ?
     ORDER BY br.borrow_date DESC`,
    [req.user.id],
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json(result);
    }
  );
});

router.get("/admin-analytics", verifyToken, authorizeRoles("admin"), (req, res) => {
  const analytics = {};
  const fineExpr = getFinePerDayExpression();
  db.query("SELECT COUNT(*) AS totalBooks FROM books", (err, r1) => {
    analytics.totalBooks = r1[0].totalBooks;
    db.query("SELECT COUNT(*) AS totalUsers FROM users", (err, r2) => {
      analytics.totalUsers = r2[0].totalUsers;
      db.query("SELECT COUNT(*) AS totalBorrowed FROM borrow_records WHERE status='borrowed'", (err, r3) => {
        analytics.totalBorrowed = r3[0].totalBorrowed;
        db.query("SELECT COUNT(*) AS overdueBooks FROM borrow_records WHERE status='borrowed' AND due_date < NOW()", (err, r4) => {
          analytics.overdueBooks = r4[0].overdueBooks;
          db.query(
            `SELECT SUM(GREATEST(DATEDIFF(NOW(), due_date),0) * ${fineExpr}) AS totalFine FROM borrow_records WHERE status='borrowed' AND due_date < NOW()`,
            (err, r5) => {
              analytics.totalFine = r5[0]?.totalFine || 0;
              res.json(analytics);
            }
          );
        });
      });
    });
  });
});

router.get("/librarian-analytics", verifyToken, authorizeRoles("librarian", "admin"), (req, res) => {
  const analytics = {};
  const fineExpr = getFinePerDayExpression();
  db.query("SELECT COUNT(*) AS totalBooks FROM books", (err, r1) => {
    analytics.totalBooks = r1[0].totalBooks;
    db.query("SELECT COUNT(*) AS totalBorrowed FROM borrow_records WHERE status='borrowed'", (err, r2) => {
      analytics.totalBorrowed = r2[0].totalBorrowed;
      db.query("SELECT COUNT(*) AS overdueBooks FROM borrow_records WHERE status='borrowed' AND due_date < NOW()", (err, r3) => {
        analytics.overdueBooks = r3[0].overdueBooks;
        db.query("SELECT COUNT(*) AS pendingRequests FROM borrow_requests WHERE status='pending'", (err, r4) => {
          analytics.pendingRequests = r4[0].pendingRequests;
          db.query(
            `SELECT SUM(GREATEST(DATEDIFF(NOW(), due_date),0) * ${fineExpr}) AS totalFine FROM borrow_records WHERE status='borrowed' AND due_date < NOW()`,
            (err, r5) => {
              analytics.totalFine = r5[0]?.totalFine || 0;
              res.json(analytics);
            }
          );
        });
      });
    });
  });
});

router.get("/overdue-records", verifyToken, authorizeRoles("admin", "librarian"), (req, res) => {
  const fineExpr = getFinePerDayExpression();
  db.query(
    `SELECT br.id, u.email, b.title, b.author, br.borrow_date, br.due_date,
            DATEDIFF(NOW(), br.due_date) AS days_overdue,
            DATEDIFF(NOW(), br.due_date) * ${fineExpr} AS fine
     FROM borrow_records br
     JOIN users u ON u.id = br.user_id
     JOIN books b ON b.id = br.book_id
     WHERE br.status = 'borrowed' AND br.due_date < NOW()
     ORDER BY days_overdue DESC`,
    (err, result) => {
      if (err) return res.status(500).json({ message: "DB Error", detail: err.message });
      res.json(result);
    }
  );
});

router.get("/penalty-settings", verifyToken, authorizeRoles("admin"), (req, res) => {
  db.query("SELECT fine_per_day FROM penalty_settings LIMIT 1", (err, result) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    res.json({ fine_per_day: result?.length ? result[0].fine_per_day : 10 });
  });
});

router.put("/penalty-settings", verifyToken, authorizeRoles("admin"), validatePenaltySettings, (req, res) => {
  const { fine_per_day } = req.body;
  db.query(
    "INSERT INTO penalty_settings (fine_per_day) VALUES (?) ON DUPLICATE KEY UPDATE fine_per_day = VALUES(fine_per_day)",
    [fine_per_day],
    (err) => {
      if (err) return res.status(500).json({ message: "Update failed" });
      res.json({ message: "Penalty settings updated", fine_per_day });
    }
  );
});

/* USER: REQUEST RETURN */
router.post("/request-return/:borrow_id", verifyToken, authorizeRoles("user"), (req, res) => {
  const borrowId = req.params.borrow_id;
  const userId   = req.user.id;

  db.query(
    `SELECT br.*, b.title FROM borrow_records br JOIN books b ON b.id = br.book_id WHERE br.id = ? AND br.user_id = ? AND br.status = 'borrowed'`,
    [borrowId, userId],
    (err, rows) => {
      if (err)  return res.status(500).json({ message: "DB Error" });
      if (!rows.length) return res.status(404).json({ message: "Active borrow not found" });

      if (rows[0].return_requested)
        return res.status(400).json({ message: "Return already requested — please bring the book to the library." });

      db.query(
        "UPDATE borrow_records SET return_requested = 1, return_requested_at = NOW() WHERE id = ?",
        [borrowId],
        (updateErr) => {
          if (updateErr) return res.status(500).json({ message: "Request failed" });

          // In-app + NEW email to all librarians/admins
          db.query("SELECT id, email FROM users WHERE role IN ('admin','librarian')", (sErr, staff) => {
            if (!sErr && staff.length) {
              db.query("SELECT email FROM users WHERE id = ?", [userId], (uErr, uRows) => {
                const userEmail = (!uErr && uRows.length) ? uRows[0].email : "Unknown";
                staff.forEach((s) => {
                  db.query(
                    "INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'general', 'Return Request', ?)",
                    [s.id, `User (${userEmail}) has requested to return "${rows[0].title}". Please process the return.`]
                  );
                  sendReturnRequested(s.email, userEmail, rows[0].title);
                });
              });
            }
          });

          db.query(
            "INSERT INTO notifications (user_id, type, title, message) VALUES (?, 'general', 'Return Requested', ?)",
            [userId, `Your return request for "${rows[0].title}" has been submitted. Please bring the book to the library counter.`]
          );

          res.json({ message: `Return request submitted for "${rows[0].title}". Please bring the book to the library.` });
        }
      );
    }
  );
});

/* LIBRARIAN: GET ALL RETURN REQUESTS */
router.get("/return-requests", verifyToken, authorizeRoles("admin", "librarian"), (req, res) => {
  const fineExpr = "(SELECT fine_per_day FROM penalty_settings LIMIT 1)";
  db.query(
    `SELECT br.id, br.user_id, br.book_id, br.borrow_date, br.due_date, br.return_requested_at,
       u.email AS user_email, b.title AS book_title, b.author,
       GREATEST(DATEDIFF(NOW(), br.due_date), 0) * ${fineExpr} AS fine
     FROM borrow_records br
     JOIN users u ON u.id = br.user_id
     JOIN books b ON b.id = br.book_id
     WHERE br.return_requested = 1 AND br.status = 'borrowed'
     ORDER BY br.return_requested_at DESC`,
    (err, results) => {
      if (err) return res.status(500).json({ message: "DB Error" });
      res.json(results);
    }
  );
});

/* GET SINGLE BOOK — MUST BE LAST */
router.get("/:id", verifyToken, (req, res) => {
  db.query("SELECT * FROM books WHERE id = ?", [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ message: "DB Error" });
    if (!result.length) return res.status(404).json({ message: "Book not found" });
    res.json(result[0]);
  });
});

module.exports = router;