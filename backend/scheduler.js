// backend/scheduler.js
const cron = require("node-cron");
const db   = require("./config/db");
const {
  sendDueSoonReminder,
  sendOverdueAlert,
  sendLowStockAlert,
  sendOverdueDigestToStaff, // ✅ NEW
} = require("./emailService");

const createNotif = (userId, type, title, message) => {
  db.query(
    "INSERT INTO notifications (user_id, type, title, message) VALUES (?, ?, ?, ?)",
    [userId, type, title, message],
    (err) => { if (err) console.error("Notif insert error:", err.message); }
  );
};

const alreadyNotifiedToday = (userId, type, bookTitle, callback) => {
  db.query(
    `SELECT id FROM notifications
     WHERE user_id = ? AND type = ? AND DATE(created_at) = CURDATE() AND message LIKE ?`,
    [userId, type, `%${bookTitle}%`],
    (err, rows) => callback(err, rows && rows.length > 0)
  );
};

cron.schedule("0 8 * * *", () => {
  console.log("[Scheduler] Running daily notification check...");

  // 1. Due in 2 days — notify user
  db.query(
    `SELECT br.id, br.user_id, b.title, br.due_date
     FROM borrow_records br
     JOIN books b ON b.id = br.book_id
     WHERE br.status = 'borrowed'
       AND DATE(br.due_date) = DATE(NOW() + INTERVAL 2 DAY)`,
    (err, rows) => {
      if (err) return console.error("[Scheduler] due-soon error:", err);
      rows.forEach((row) => {
        alreadyNotifiedToday(row.user_id, "due_soon", row.title, (e, exists) => {
          if (!exists) {
            createNotif(
              row.user_id, "due_soon", "Book Due Soon",
              `Your book "${row.title}" is due on ${new Date(row.due_date).toLocaleDateString()}. Please return it on time to avoid fines.`
            );
            db.query(
              "SELECT email, email_notify FROM users WHERE id = ?",
              [row.user_id],
              (uErr, uRows) => {
                if (!uErr && uRows.length && uRows[0].email_notify) {
                  sendDueSoonReminder(uRows[0].email, row.title, row.due_date);
                }
              }
            );
          }
        });
      });
      if (rows.length) console.log(`[Scheduler] Due-soon: ${rows.length} notification(s) sent`);
    }
  );

  // 2. Overdue books — notify user + ✅ send daily digest to all staff
  db.query(
    `SELECT br.id, br.user_id, b.title, br.due_date,
            u.email AS user_email,
            DATEDIFF(NOW(), br.due_date) AS days_overdue,
            DATEDIFF(NOW(), br.due_date) * (SELECT fine_per_day FROM penalty_settings LIMIT 1) AS fine
     FROM borrow_records br
     JOIN books b ON b.id = br.book_id
     JOIN users u ON u.id = br.user_id
     WHERE br.status = 'borrowed' AND br.due_date < NOW()`,
    (err, rows) => {
      if (err) return console.error("[Scheduler] overdue error:", err);

      rows.forEach((row) => {
        alreadyNotifiedToday(row.user_id, "overdue", row.title, (e, exists) => {
          if (!exists) {
            // In-app notification to user
            createNotif(
              row.user_id, "overdue", "Book Overdue",
              `"${row.title}" is ${row.days_overdue} day(s) overdue. Current fine: Rs.${row.fine}. Please return it immediately.`
            );
            // Email to user
            db.query(
              "SELECT email, email_notify FROM users WHERE id = ?",
              [row.user_id],
              (uErr, uRows) => {
                if (!uErr && uRows.length && uRows[0].email_notify) {
                  sendOverdueAlert(uRows[0].email, row.title, row.days_overdue, row.fine);
                }
              }
            );
          }
        });
      });

      // ✅ NEW: Send one daily overdue digest email to all staff
      if (rows.length) {
        db.query(
          "SELECT email FROM users WHERE role IN ('admin','librarian') AND email_notify = 1",
          (sErr, staff) => {
            if (!sErr && staff.length) {
              const digestList = rows.map((r) => ({
                title: r.title,
                email: r.user_email,
                days_overdue: r.days_overdue,
                fine: r.fine,
              }));
              staff.forEach((s) => sendOverdueDigestToStaff(s.email, digestList));
              console.log(`[Scheduler] Overdue digest sent to ${staff.length} staff member(s)`);
            }
          }
        );
      }

      if (rows.length) console.log(`[Scheduler] Overdue: ${rows.length} notification(s) sent`);
    }
  );

  // 3. Low stock — notify admins (in-app + email)
  db.query(
    "SELECT id AS book_id, title, author, available_copies, total_copies FROM books WHERE available_copies <= 2",
    (err, books) => {
      if (err || !books.length) return;

      db.query("SELECT id, email FROM users WHERE role = 'admin'", (uErr, admins) => {
        if (uErr || !admins.length) return;

        const adminEmails = admins.map((a) => a.email);
        sendLowStockAlert(adminEmails.join(","), books);

        admins.forEach((admin) => {
          books.forEach((book) => {
            alreadyNotifiedToday(admin.id, "low_stock", book.title, (e, exists) => {
              if (!exists) {
                createNotif(
                  admin.id, "low_stock", "Low Stock Alert",
                  `"${book.title}" has only ${book.available_copies} copy(ies) left.`
                );
              }
            });
          });
        });
        console.log(`[Scheduler] Low stock alerts: ${books.length} book(s)`);
      });
    }
  );
}, { timezone: "Asia/Kolkata" });

console.log("[Scheduler] Initialized — daily job at 8:00 AM IST");
// At the bottom of scheduler.js, wrap everything in a function:
const startScheduler = () => {
  cron.schedule("0 8 * * *", () => {
    // ... all your existing code
  }, { timezone: "Asia/Kolkata" });

  console.log("[Scheduler] Initialized — daily job at 8:00 AM IST");
};

module.exports = { startScheduler };