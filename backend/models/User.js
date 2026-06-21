const db = require("../config/db");

const User = {

  findByEmail: (email, callback) => {
    db.query("SELECT * FROM users WHERE email = ?", [email], callback);
  },

  create: (userData, callback) => {
    const { email, password, role, otp, otpExpiry } = userData;

    db.query(
      "INSERT INTO users (email, password, role, otp, otpExpiry) VALUES (?, ?, ?, ?, ?)",
      [email, password, role, otp, otpExpiry],
      callback
    );
  },

  verifyUser: (email, callback) => {
    db.query(
      "UPDATE users SET isVerified = true, otp = NULL, otpExpiry = NULL WHERE email = ?",
      [email],
      callback
    );
  }
};

module.exports = User;