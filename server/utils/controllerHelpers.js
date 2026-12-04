const mongoose = require("mongoose");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Resolves either a positive numeric business ID or a valid MongoDB ObjectId into a Mongoose query.
 */
const resolveIdOrNumericQuery = (rawId) => {
  if (typeof rawId !== "string" && typeof rawId !== "number") return null;
  const trimmed = String(rawId).trim();
  if (/^\d+$/.test(trimmed)) return { id: Number(trimmed) };
  if (mongoose.isValidObjectId(trimmed)) return { _id: trimmed };
  return null;
};

/**
 * Validates a MongoDB ObjectId param and writes a consistent 400 response when invalid.
 */
const validateObjectId = (id, res, message = "Invalid ID.") => {
  if (mongoose.isValidObjectId(id)) return true;
  res.status(400).json({ success: false, message });
  return false;
};

/**
 * Builds the standard Mongoose ownership filter matching either userId or normalized email.
 */
const buildOwnerFilter = (user) => ({
  $or: [{ userId: user._id }, { userEmail: user.email.toLowerCase() }],
});

/**
 * Sends a safe 500 JSON response without leaking internal stack or error details in production.
 */
const sendServerError = (res, message, error, extra = {}) => {
  const payload = { success: false, message, ...extra };
  if (process.env.NODE_ENV !== "production" && error?.message) {
    payload.error = error.message;
  }
  return res.status(500).json(payload);
};

module.exports = {
  EMAIL_REGEX,
  resolveIdOrNumericQuery,
  validateObjectId,
  buildOwnerFilter,
  sendServerError,
};
