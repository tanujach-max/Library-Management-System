// backend/emailService.js
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ── Base email template ──
const baseTemplate = (title, content, footerNote = "") => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
    .wrapper { max-width: 580px; margin: 40px auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
    .header  { background: #0f0f1a; padding: 28px 32px; text-align: center; }
    .header h1 { color: #f5c518; margin: 0; font-size: 22px; letter-spacing: 1px; }
    .header p  { color: #666; margin: 6px 0 0; font-size: 13px; }
    .body    { padding: 28px 32px; }
    .body h2 { color: #1a1a2e; font-size: 18px; margin: 0 0 12px; }
    .body p  { color: #555; font-size: 14px; line-height: 1.6; margin: 0 0 12px; }
    .info-box { background: #f8f9fa; border-left: 4px solid #f5c518; border-radius: 6px; padding: 14px 16px; margin: 16px 0; }
    .info-box p { margin: 4px 0; font-size: 13px; color: #444; }
    .info-box strong { color: #1a1a2e; }
    .badge   { display: inline-block; padding: 5px 14px; border-radius: 20px; font-size: 12px; font-weight: 700; }
    .badge.danger  { background: #fde8e8; color: #c0392b; }
    .badge.warning { background: #fef9e7; color: #d4860a; }
    .badge.success { background: #e8f8ee; color: #1a7a35; }
    .badge.info    { background: #e8f4ff; color: #2471a3; }
    .footer  { background: #f8f9fa; padding: 16px 32px; text-align: center; border-top: 1px solid #eee; }
    .footer p { color: #aaa; font-size: 11px; margin: 0; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <h1>📚 LIBRARY</h1>
      <p>Management System</p>
    </div>
    <div class="body">
      <h2>${title}</h2>
      ${content}
    </div>
    <div class="footer">
      <p>${footerNote || "This is an automated message from Library Management System. Do not reply."}</p>
    </div>
  </div>
</body>
</html>
`;

// ── Send email helper ──
const sendEmail = async (to, subject, html) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log(`[Email] Skipped (no credentials): ${subject} → ${to}`);
    return;
  }
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || `Library System <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log(`[Email] Sent: "${subject}" → ${to}`);
  } catch (err) {
    console.error(`[Email] Failed to send "${subject}" → ${to}:`, err.message);
  }
};

/* ══════════════════════════════════════════════
   USER-FACING TEMPLATES
══════════════════════════════════════════════ */

// 1. Borrow request approved
const sendBorrowApproved = (email, bookTitle, dueDate) =>
  sendEmail(
    email,
    `✅ Borrow Request Approved — ${bookTitle}`,
    baseTemplate(
      "Your Borrow Request is Approved!",
      `<p>Great news! Your request to borrow the following book has been approved.</p>
       <div class="info-box">
         <p><strong>Book:</strong> ${bookTitle}</p>
         <p><strong>Due Date:</strong> ${new Date(dueDate).toLocaleDateString("en-IN", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}</p>
       </div>
       <p>Please collect your book from the library at your earliest convenience.</p>
       <p><span class="badge warning">⏰ Please return by the due date to avoid fines</span></p>`
    )
  );

// 2. Borrow request rejected
const sendBorrowRejected = (email, bookTitle) =>
  sendEmail(
    email,
    `❌ Borrow Request Not Approved — ${bookTitle}`,
    baseTemplate(
      "Borrow Request Update",
      `<p>Unfortunately, your request for <strong>${bookTitle}</strong> could not be approved at this time.</p>
       <p>Please visit the library or contact the librarian for more information.</p>
       <p><span class="badge info">💬 Contact us for assistance</span></p>`
    )
  );

// 3. Due date reminder (2 days before) — sent by scheduler
const sendDueSoonReminder = (email, bookTitle, dueDate) =>
  sendEmail(
    email,
    `⏰ Book Due in 2 Days — ${bookTitle}`,
    baseTemplate(
      "Reminder: Book Due Soon",
      `<p>This is a friendly reminder that your borrowed book is due in <strong>2 days</strong>.</p>
       <div class="info-box">
         <p><strong>Book:</strong> ${bookTitle}</p>
         <p><strong>Due Date:</strong> ${new Date(dueDate).toLocaleDateString("en-IN", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}</p>
       </div>
       <p>Please return the book on time to avoid fines.</p>
       <p><span class="badge warning">⚠ Avoid fines by returning on time</span></p>`
    )
  );

// 4. Overdue alert (to user) — sent by scheduler
const sendOverdueAlert = (email, bookTitle, daysOverdue, fine) =>
  sendEmail(
    email,
    `🚨 Overdue Book — ${bookTitle}`,
    baseTemplate(
      "Your Book is Overdue",
      `<p>Your borrowed book is now <strong>${daysOverdue} day(s) overdue</strong>. A fine is accumulating daily.</p>
       <div class="info-box">
         <p><strong>Book:</strong> ${bookTitle}</p>
         <p><strong>Days Overdue:</strong> ${daysOverdue} days</p>
         <p><strong>Current Fine:</strong> ₹${fine}</p>
       </div>
       <p>Please return the book as soon as possible to stop further fines.</p>
       <p><span class="badge danger">🚨 Immediate return required</span></p>`
    )
  );

// 5. Book returned confirmation
const sendReturnConfirmation = (email, bookTitle, totalFine) =>
  sendEmail(
    email,
    `📚 Book Returned — ${bookTitle}`,
    baseTemplate(
      "Book Returned Successfully",
      `<p>Thank you! Your book has been successfully returned.</p>
       <div class="info-box">
         <p><strong>Book:</strong> ${bookTitle}</p>
         <p><strong>Fine:</strong> ${totalFine > 0 ? `₹${totalFine}` : "No fine — returned on time! 🎉"}</p>
       </div>
       ${totalFine > 0
         ? `<p><span class="badge danger">₹${totalFine} fine applied</span></p>`
         : `<p><span class="badge success">✅ No fines — great job!</span></p>`}`
    )
  );

// 6. Renewal confirmation (to user)
const sendRenewalConfirmation = (email, bookTitle, newDueDate, renewalsLeft) =>
  sendEmail(
    email,
    `🔄 Book Renewed — ${bookTitle}`,
    baseTemplate(
      "Book Renewal Confirmed",
      `<p>Your book has been successfully renewed.</p>
       <div class="info-box">
         <p><strong>Book:</strong> ${bookTitle}</p>
         <p><strong>New Due Date:</strong> ${new Date(newDueDate).toLocaleDateString("en-IN", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}</p>
         <p><strong>Renewals Remaining:</strong> ${renewalsLeft}</p>
       </div>
       <p><span class="badge success">✅ Renewal successful</span></p>`
    )
  );

// 7. Due date changed by librarian
const sendDueDateChanged = (email, bookTitle, oldDate, newDate, reason) =>
  sendEmail(
    email,
    `📅 Due Date Updated — ${bookTitle}`,
    baseTemplate(
      "Your Due Date Has Been Changed",
      `<p>A librarian has updated the due date for your borrowed book.</p>
       <div class="info-box">
         <p><strong>Book:</strong> ${bookTitle}</p>
         <p><strong>Previous Due Date:</strong> ${new Date(oldDate).toLocaleDateString()}</p>
         <p><strong>New Due Date:</strong> ${new Date(newDate).toLocaleDateString("en-IN", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}</p>
         ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ""}
       </div>`
    )
  );

// 8. Welcome email on signup
const sendWelcomeEmail = (email, fullName, role = "Member") =>
  sendEmail(
    email,
    "👋 Welcome to the Library!",
    baseTemplate(
      `Welcome, ${fullName || "Reader"}!`,
      `<p>Your account has been successfully created. You can now browse books, request borrows, and manage your reading journey.</p>
       <div class="info-box">
         <p><strong>Email:</strong> ${email}</p>
         <p><strong>Role:</strong> ${role.charAt(0).toUpperCase() + role.slice(1)}</p>
       </div>
       <p><span class="badge success">✅ Account activated</span></p>`
    )
  );

// 9. Password reset OTP
const sendPasswordResetOTP = (email, otp) =>
  sendEmail(
    email,
    "🔐 Password Reset OTP — Library",
    baseTemplate(
      "Password Reset Request",
      `<p>You requested to reset your password. Use the OTP below:</p>
       <div style="text-align:center; margin: 24px 0;">
         <div style="display:inline-block; background:#0f0f1a; color:#f5c518; font-size:32px; font-weight:900; letter-spacing:12px; padding:16px 28px; border-radius:10px;">
           ${otp}
         </div>
       </div>
       <p>This OTP expires in <strong>10 minutes</strong>. Do not share it with anyone.</p>
       <p><span class="badge danger">⚠ If you didn't request this, ignore this email</span></p>`
    )
  );

// 10. Low stock alert for admin
const sendLowStockAlert = (adminEmail, books) =>
  sendEmail(
    adminEmail,
    "📦 Low Stock Alert — Library",
    baseTemplate(
      "Low Stock Books Require Attention",
      `<p>The following books are running low on available copies:</p>
       ${books.map(b => `
         <div class="info-box">
           <p><strong>${b.title}</strong> by ${b.author}</p>
           <p>Available: <strong style="color:#c0392b">${b.available_copies}</strong> / ${b.total_copies} copies</p>
         </div>`).join("")}
       <p><span class="badge warning">📦 Please restock soon</span></p>`
    )
  );

/* ══════════════════════════════════════════════
   STAFF-FACING TEMPLATES
══════════════════════════════════════════════ */

// 11. Alert staff when a user submits a borrow request
// Called as: sendBorrowRequested(staffEmail, userEmail, bookTitle)
const sendBorrowRequested = (staffEmail, userEmail, bookTitle) =>
  sendEmail(
    staffEmail,
    `📬 New Borrow Request — ${bookTitle}`,
    baseTemplate(
      "New Borrow Request Received",
      `<p>A member has submitted a new borrow request that needs your review.</p>
       <div class="info-box">
         <p><strong>Book:</strong> ${bookTitle}</p>
         <p><strong>Requested by:</strong> ${userEmail}</p>
       </div>
       <p>Please log in to the library system to approve or reject this request.</p>
       <p><span class="badge info">📬 Action required</span></p>`,
      "This alert was sent to all librarians and admins."
    )
  );

// 12. Alert staff when a user submits a return request
// Called as: sendReturnRequested(staffEmail, userEmail, bookTitle)
const sendReturnRequested = (staffEmail, userEmail, bookTitle) =>
  sendEmail(
    staffEmail,
    `📥 Return Request — ${bookTitle}`,
    baseTemplate(
      "Member Has Requested to Return a Book",
      `<p>A member has submitted a return request. Please process it at the library counter.</p>
       <div class="info-box">
         <p><strong>Book:</strong> ${bookTitle}</p>
         <p><strong>Requested by:</strong> ${userEmail}</p>
       </div>
       <p>Process the return in the library system once the book is received.</p>
       <p><span class="badge warning">📥 Return pending processing</span></p>`,
      "This alert was sent to all librarians and admins."
    )
  );

// 13. Alert staff when a user renews a book
// Called as: sendRenewalAlert(staffEmail, userEmail, bookTitle, newDueDate, renewalsUsed)
const sendRenewalAlert = (staffEmail, userEmail, bookTitle, newDueDate, renewalsUsed) =>
  sendEmail(
    staffEmail,
    `🔄 Book Renewed by Member — ${bookTitle}`,
    baseTemplate(
      "Book Renewal Notification",
      `<p>A member has renewed a borrowed book.</p>
       <div class="info-box">
         <p><strong>Book:</strong> ${bookTitle}</p>
         <p><strong>Renewed by:</strong> ${userEmail}</p>
         <p><strong>New Due Date:</strong> ${new Date(newDueDate).toLocaleDateString("en-IN", { weekday:"long", year:"numeric", month:"long", day:"numeric" })}</p>
         <p><strong>Renewals Used:</strong> ${renewalsUsed}/2</p>
       </div>
       <p><span class="badge info">🔄 No action required — for your records</span></p>`,
      "This alert was sent to all librarians and admins."
    )
  );

// 14. Daily overdue digest for staff — sent by scheduler
const sendOverdueDigestToStaff = (staffEmail, overdueList) =>
  sendEmail(
    staffEmail,
    `🚨 Daily Overdue Report — ${overdueList.length} book(s) overdue`,
    baseTemplate(
      "Daily Overdue Books Report",
      `<p>The following books are currently overdue. Please follow up with the respective members.</p>
       ${overdueList.map(b => `
         <div class="info-box">
           <p><strong>Book:</strong> ${b.title}</p>
           <p><strong>Member Email:</strong> ${b.email}</p>
           <p><strong>Days Overdue:</strong> ${b.days_overdue} day(s)</p>
           <p><strong>Fine Accumulated:</strong> ₹${b.fine}</p>
         </div>`).join("")}
       <p><span class="badge danger">🚨 Please follow up with members</span></p>`,
      "This is an automated daily report sent to all librarians and admins."
    )
  );

module.exports = {
  sendBorrowApproved,
  sendBorrowRejected,
  sendDueSoonReminder,
  sendOverdueAlert,
  sendReturnConfirmation,
  sendRenewalConfirmation,
  sendDueDateChanged,
  sendWelcomeEmail,
  sendPasswordResetOTP,
  sendLowStockAlert,
  // Staff alerts — these are the names used in bookRoutes.js
  sendBorrowRequested,
  sendReturnRequested,
  sendRenewalAlert,
  sendOverdueDigestToStaff,
};