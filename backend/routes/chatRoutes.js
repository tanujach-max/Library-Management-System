// backend/routes/chatRoutes.js
// Uses Groq API (free) — npm install groq-sdk
const express = require("express");
const router = express.Router();
const Groq = require("groq-sdk");
const verifyToken = require("../middleware/verifyToken");
const db = require("../config/db");

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const CHAT_LIMITS = {
  none:    5,
  basic:   10,
  medium:  25,
  premium: Infinity,
};

const getTodayUsage = (userId) => new Promise((resolve, reject) => {
  db.query(
    "SELECT count FROM chat_usage WHERE user_id = ? AND date = CURDATE()",
    [userId],
    (err, rows) => {
      if (err) return reject(err);
      resolve(rows.length ? rows[0].count : 0);
    }
  );
});

const incrementUsage = (userId) => {
  db.query(
    `INSERT INTO chat_usage (user_id, date, count) VALUES (?, CURDATE(), 1)
     ON DUPLICATE KEY UPDATE count = count + 1`,
    [userId]
  );
};

/* ═══════════════════════════════════════════════
   Fetch context data based on role
═══════════════════════════════════════════════ */
const getContextData = (role, userId) => new Promise((resolve) => {

  // ✅ For users — fetch THEIR OWN borrow data
  if (role === "user") {
    db.query(
      `SELECT
         b.title, b.author, br.borrow_date, br.due_date,
         br.return_date, br.status, br.renewal_count,
         GREATEST(DATEDIFF(NOW(), br.due_date), 0) *
           (SELECT fine_per_day FROM penalty_settings LIMIT 1) AS fine
       FROM borrow_records br
       JOIN books b ON b.id = br.book_id
       WHERE br.user_id = ?
       ORDER BY br.status = 'borrowed' DESC, br.borrow_date DESC
       LIMIT 10`,
      [userId],
      (err, rows) => {
        if (err || !rows.length) return resolve("This user has no borrow records.");

        const active   = rows.filter((r) => r.status === "borrowed");
        const returned = rows.filter((r) => r.status === "returned");

        let context = `=== USER'S PERSONAL BORROW DATA ===\n`;
        context += `Total active borrows: ${active.length}\n`;

        if (active.length > 0) {
          context += `\nCurrently borrowed books:\n`;
          active.forEach((r, i) => {
            const isOverdue = new Date(r.due_date) < new Date();
            const daysLeft  = Math.ceil((new Date(r.due_date) - new Date()) / (1000 * 60 * 60 * 24));
            context += `${i + 1}. "${r.title}" by ${r.author}\n`;
            context += `   Borrowed: ${new Date(r.borrow_date).toLocaleDateString()}\n`;
            context += `   Due: ${new Date(r.due_date).toLocaleDateString()}\n`;
            context += `   Status: ${isOverdue ? `OVERDUE by ${Math.abs(daysLeft)} days, Fine: Rs.${r.fine}` : `Due in ${daysLeft} days`}\n`;
            context += `   Renewals used: ${r.renewal_count || 0}/2\n`;
          });
        } else {
          context += `\nNo currently active borrows.\n`;
        }

        if (returned.length > 0) {
          context += `\nPreviously returned: ${returned.length} book(s)\n`;
        }

        context += `\n=== END OF USER DATA ===`;
        resolve(context);
      }
    );
    return;
  }

  // For admin/librarian — fetch system stats
  db.query(
    `SELECT
       (SELECT COUNT(*) FROM books) AS books,
       (SELECT COUNT(*) FROM users) AS users,
       (SELECT COUNT(*) FROM borrow_records WHERE status='borrowed') AS active,
       (SELECT COUNT(*) FROM borrow_records WHERE status='borrowed' AND due_date < NOW()) AS overdue,
       (SELECT COUNT(*) FROM borrow_requests WHERE status='pending') AS pending`,
    (err, rows) => {
      if (err || !rows.length) return resolve("Stats unavailable");
      const s = rows[0];
      resolve(`Books:${s.books} | Users:${s.users} | ActiveBorrows:${s.active} | Overdue:${s.overdue} | PendingRequests:${s.pending}`);
    }
  );
});

/* ═══════════════════════════════════════════════
   SYSTEM PROMPTS
═══════════════════════════════════════════════ */
const getSystemPrompt = (role, context) => {
  const base = `You are Librario, a smart and friendly AI assistant for a Library Management System.
Today's date is ${new Date().toLocaleDateString()}.
Be helpful, concise, and warm. Only answer library-related questions.
IMPORTANT: Always use the exact data provided in the context. Never say "0 books" if the context shows active borrows.`;

  if (role === "admin") return `${base}
You are speaking with an ADMIN. Help with user management, books, reports, fines, memberships, and system settings.
SYSTEM STATS: ${context}`;

  if (role === "librarian") return `${base}
You are speaking with a LIBRARIAN. Help with borrow requests, returns, members, due dates, and renewals.
SYSTEM STATS: ${context}`;

  return `${base}
You are speaking with a MEMBER. Use the data below to answer their personal questions accurately.
If they ask "how many books do I have" — count the active borrows from the data below.
If they ask about fines — use the exact fine amounts from the data below.
If they ask about due dates — use the exact dates from the data below.

${context}

Also help with:
- How to request new books
- Membership plans: Basic(Rs.199/mo, 10 AI questions/day), Medium(Rs.499/3mo, 25/day), Premium(Rs.999/6mo, unlimited)
- Free users: 5 AI questions/day
- Book renewals (max 2 times, not allowed if overdue)`;
};

/* ═══════════════════════════════════════════════
   GET /api/chat/limit
═══════════════════════════════════════════════ */
router.get("/limit", verifyToken, async (req, res) => {
  const role = req.user.role || "user";
  if (role === "admin" || role === "librarian")
    return res.json({ limit: -1, used: 0, remaining: -1, plan: "unlimited" });

  try {
    const plan = await new Promise((resolve, reject) => {
      db.query(
        "SELECT plan_type FROM memberships WHERE user_id = ? AND status = 'active'",
        [req.user.id],
        (err, rows) => {
          if (err) return reject(err);
          resolve(rows.length ? rows[0].plan_type : "none");
        }
      );
    });
    const limit     = CHAT_LIMITS[plan] || CHAT_LIMITS.none;
    const used      = await getTodayUsage(req.user.id);
    const remaining = limit === Infinity ? -1 : Math.max(0, limit - used);
    res.json({ limit: limit === Infinity ? -1 : limit, used, remaining, plan });
  } catch (err) {
    res.status(500).json({ message: "DB Error" });
  }
});

/* ═══════════════════════════════════════════════
   POST /api/chat
═══════════════════════════════════════════════ */
router.post("/", verifyToken, async (req, res) => {
  const { message, history = [] } = req.body;
  const role   = req.user.role || "user";
  const userId = req.user.id;

  if (!message || !message.trim())
    return res.status(400).json({ message: "Message is required" });

  // Check limits for users
  if (role === "user") {
    try {
      const plan = await new Promise((resolve, reject) => {
        db.query(
          "SELECT plan_type FROM memberships WHERE user_id = ? AND status = 'active'",
          [userId],
          (err, rows) => {
            if (err) return reject(err);
            resolve(rows.length ? rows[0].plan_type : "none");
          }
        );
      });
      const limit = CHAT_LIMITS[plan] || CHAT_LIMITS.none;
      if (limit !== Infinity) {
        const used = await getTodayUsage(userId);
        if (used >= limit) {
          return res.status(429).json({
            message: "Daily limit reached",
            limit, used, plan,
            upgrade_message:
              plan === "none"   ? "You have used all 5 free questions today. Upgrade to Basic (10/day), Medium (25/day), or Premium (unlimited)!"
              : plan === "basic"  ? "You have used all 10 questions today. Upgrade to Medium (25/day) or Premium (unlimited)!"
              : plan === "medium" ? "You have used all 25 questions today. Upgrade to Premium for unlimited questions!"
              : "Daily limit reached.",
          });
        }
      }
    } catch (err) {
      console.error("Limit check error:", err);
    }
  }

  try {
    // ✅ Fetch fresh context every message so data is always current
    const context      = await getContextData(role, userId);
    const systemPrompt = getSystemPrompt(role, context);

    const messages = [
      ...history.slice(-10).map((h) => ({ role: h.role, content: h.content })),
      { role: "user", content: message.trim() },
    ];

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      max_tokens: 1024,
      messages: [
        { role: "system", content: systemPrompt },
        ...messages,
      ],
    });

    const reply = completion.choices[0]?.message?.content || "Sorry, I could not generate a response.";

    if (role === "user") incrementUsage(userId);

    res.json({ reply });

  } catch (err) {
    console.error("Chat API error:", err.message);
    res.status(500).json({ message: "AI service error", detail: err.message });
  }
});

module.exports = router;