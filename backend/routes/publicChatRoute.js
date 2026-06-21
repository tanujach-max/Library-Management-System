// backend/routes/publicChatRoute.js
// A lightweight public chatbot for the homepage — no login required
// Uses the same Groq setup as chatRoutes.js
const express = require("express");
const router  = express.Router();
const Groq    = require("groq-sdk");

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `You are Librario, a friendly AI assistant on the homepage of a Library Management System.
You help visitors learn about the platform BEFORE they sign up.
Today's date is ${new Date().toLocaleDateString()}.

You can answer questions about:
- What the system does and who it's for
- The three roles: Admin, Librarian, and Member (User)
- Features: borrowing books, due dates, fines, renewals, overdue alerts, notifications
- Membership plans: Free (5 AI questions/day), Basic ₹199/mo (10/day), Medium ₹499/3mo (25/day), Premium ₹999/6mo (unlimited)
- How to sign up and get started
- General library / reading questions

Keep answers short, warm, and conversational — max 3-4 sentences unless more detail is needed.
Do NOT answer questions unrelated to the library system or reading.
Do NOT make up specific statistics about this library's actual data (books, users, etc.).
Encourage visitors to sign up to access the full system.`;

// Simple in-memory rate limiting per IP — max 20 requests per hour
const ipUsage = new Map();
setInterval(() => ipUsage.clear(), 60 * 60 * 1000); // clear every hour

router.post("/", async (req, res) => {
  const ip = req.ip || req.connection.remoteAddress || "unknown";
  const count = ipUsage.get(ip) || 0;
  if (count >= 20) {
    return res.status(429).json({ message: "Too many requests. Please sign up to continue chatting!" });
  }
  ipUsage.set(ip, count + 1);

  const { message, history = [] } = req.body;
  if (!message || !message.trim())
    return res.status(400).json({ message: "Message is required" });

  try {
    const messages = [
      ...history.slice(-6).map((h) => ({ role: h.role, content: h.content })),
      { role: "user", content: message.trim() },
    ];

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      max_tokens: 512,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages,
      ],
    });

    const reply = completion.choices[0]?.message?.content || "Sorry, I couldn't generate a response.";
    res.json({ reply });
  } catch (err) {
    console.error("[PublicChat] Error:", err.message);
    res.status(500).json({ message: "AI service error" });
  }
});

module.exports = router;