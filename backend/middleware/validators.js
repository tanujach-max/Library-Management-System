const { body, validationResult } = require("express-validator");

/* ===== BOOK VALIDATION ===== */
const validateBook = [
  body("title").trim().notEmpty().withMessage("Title is required"),

  body("author").trim().notEmpty().withMessage("Author is required"),

  body("category").trim().notEmpty().withMessage("Category is required"),

  body("total_copies")
    .isInt({ min: 1 })
    .withMessage("Total copies must be at least 1"),

  body("publisher")
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage("Publisher must be at most 255 characters"),

  body("publication_year")
    .optional()
    .isInt({ min: 1000, max: 9999 })
    .withMessage("Publication year must be a valid year"),

  body("isbn")
    .optional()
    .trim()
    .isLength({ max: 20 })
    .withMessage("ISBN must be at most 20 characters"),

  body("language")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Language must be at most 100 characters"),

  body("genre")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Genre must be at most 100 characters"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array(),
      });
    }
    next();
  },
];

/* ===== MEMBER VALIDATION ===== */
const validateMember = [
  body("name").trim().notEmpty().withMessage("Name is required"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email format"),

  body("phone")
    .trim()
    .notEmpty()
    .withMessage("Phone is required")
    .isMobilePhone()
    .withMessage("Invalid phone number"),

  body("membership_plan")
    .trim()
    .notEmpty()
    .withMessage("Membership plan is required"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

/* ===== MEMBERSHIP PLAN VALIDATION ===== */
const validatePlan = [
  body("plan_name").trim().notEmpty().withMessage("Plan name is required"),

  body("fee").isFloat({ min: 0 }).withMessage("Fee must be a positive number"),

  body("borrow_limit")
    .isInt({ min: 1 })
    .withMessage("Borrow limit must be at least 1"),

  body("duration_months")
    .isInt({ min: 1 })
    .withMessage("Duration must be at least 1 month"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

/* ===== PENALTY SETTINGS VALIDATION ===== */
const validatePenaltySettings = [
  body("fine_per_day")
    .isFloat({ min: 0 })
    .withMessage("Fine per day must be a positive number"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];

/* ===== PASSWORD CHANGE VALIDATION ===== */
const validatePasswordChange = [
  body("currentPassword")
    .notEmpty()
    .withMessage("Current password is required"),

  body("newPassword")
    .isLength({ min: 6 })
    .withMessage("New password must be at least 6 characters"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        errors: errors.array(),
      });
    }
    next();
  },
];

module.exports = {
  validateBook,
  validatePasswordChange,
  validateMember,
  validatePlan,
  validatePenaltySettings,
};