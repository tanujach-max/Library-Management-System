require("dotenv").config();
const errorHandler = require("./middleware/errorHandler");

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");

const app = express();

app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Server is working");
});

app.use("/api/auth", authRoutes);

const userRoutes = require("./routes/userRoutes");
app.use("/api/users", userRoutes);

const bookRoutes = require("./routes/bookRoutes");
app.use("/api/books", bookRoutes);

const memberRoutes = require("./routes/memberRoutes");
app.use("/api/members", memberRoutes);

const planRoutes = require("./routes/planRoutes");
app.use("/api/plans", planRoutes);

const issueRoutes = require("./routes/issueRoutes");
app.use("/api/issues", issueRoutes);

const PORT = process.env.PORT || 5000;

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// ADD THESE to your backend/server.js

// 1. Import notification routes
const notificationRoutes = require('./routes/notificationRoutes');

// 2. Mount (add after existing routes)
app.use('/api/notifications', notificationRoutes);

// 3. Import and start scheduler
require('./scheduler');

// Install node-cron first:
// npm install node-cron

// ADD THESE to backend/server.js

// 1. Import chat route
const chatRoutes = require('./routes/chatRoutes');

// 2. Mount
app.use('/api/chat', chatRoutes);

const profileRoutes = require('./routes/profileRoutes');
 
// 2. Mount
app.use('/api/profile', profileRoutes);

const publicChatRoute = require("./routes/publicChatRoute");
app.use("/api/public-chat", publicChatRoute);

// ADD to backend/server.js

const reportRoutes = require('./routes/reportRoutes');
app.use('/api/reports', reportRoutes);


// Replace with just this:
require("./scheduler");