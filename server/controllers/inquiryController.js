const Inquiry = require("../models/inquiryModel");
const { EMAIL_REGEX, sendServerError, validateObjectId } = require("../utils/controllerHelpers");

const TYPES = new Set(["general", "order_issue"]);
const PRIORITIES = new Set(["normal", "high", "urgent"]);

const createInquiry = async (req, res) => {
  try {
    const { name, email, phone, subject, message, orderId, type, issueCategory, orderStatus, orderTotal, priority } = req.body || {};
    if (typeof name !== "string" || typeof email !== "string" || typeof message !== "string") {
      return res.status(400).json({ success: false, message: "Name, email, and message must be valid text values." });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMsg = message.trim();
    if (cleanName.length < 2 || cleanName.length > 100) return res.status(400).json({ success: false, message: "Name must be between 2 and 100 characters." });
    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 120) return res.status(400).json({ success: false, message: "Please provide a valid email address." });
    if (cleanMsg.length < 2 || cleanMsg.length > 2000) return res.status(400).json({ success: false, message: "Message must be between 2 and 2000 characters." });

    const oid = orderId ? String(orderId).trim().slice(0, 60) : "";
    const total = Number.isFinite(Number(orderTotal)) && Number(orderTotal) >= 0 ? Number(orderTotal) : 0;

    const inquiry = await Inquiry.create({
      name: cleanName,
      email: cleanEmail,
      phone: typeof phone === "string" ? phone.trim().slice(0, 25) : "",
      subject: typeof subject === "string" && subject.trim() ? subject.trim().slice(0, 140) : (oid ? `Order #${oid} Help` : "General Inquiry"),
      message: cleanMsg,
      orderId: oid,
      type: TYPES.has(type) ? type : (oid ? "order_issue" : "general"),
      issueCategory: typeof issueCategory === "string" ? issueCategory.trim().slice(0, 80) : "",
      orderStatus: typeof orderStatus === "string" ? orderStatus.trim().slice(0, 40) : "",
      orderTotal: total,
      priority: PRIORITIES.has(priority) ? priority : (oid ? "high" : "normal"),
      isResolved: false,
    });

    const msg = oid
      ? `Support ticket for Order #${oid} submitted. Our kitchen team has been alerted!`
      : "Thank you for reaching out! Your message has been received.";
    return res.status(201).json({ success: true, message: msg, inquiry });
  } catch (err) {
    return sendServerError(res, "Failed to submit inquiry.", err);
  }
};

const getInquiries = async (_req, res) => {
  try {
    const inquiries = await Inquiry.find().sort({ createdAt: -1 });
    return res.json({ success: true, inquiries });
  } catch (err) {
    return sendServerError(res, "Failed to fetch inquiries.", err, { inquiries: [] });
  }
};

const deleteInquiry = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id, res, "Invalid inquiry ID.")) return;
    const inquiry = await Inquiry.findByIdAndDelete(req.params.id);
    if (!inquiry) return res.status(404).json({ success: false, message: "Inquiry not found" });
    return res.json({ success: true, message: "Inquiry deleted successfully" });
  } catch (err) {
    return sendServerError(res, "Failed to delete inquiry.", err);
  }
};

const replyInquiry = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id, res, "Invalid inquiry ID.")) return;
    const reply = req.body?.replyMessage;
    if (typeof reply !== "string" || !reply.trim() || reply.trim().length > 2000) {
      return res.status(400).json({ success: false, message: "Reply message must be 1–2000 characters." });
    }
    const inquiry = await Inquiry.findByIdAndUpdate(
      req.params.id,
      { status: "Replied", replyMessage: reply.trim(), repliedAt: new Date() },
      { returnDocument: "after" }
    );
    if (!inquiry) return res.status(404).json({ success: false, message: "Inquiry not found." });
    return res.json({ success: true, message: "Reply recorded successfully", inquiry });
  } catch (err) {
    return sendServerError(res, "Failed to record reply.", err);
  }
};

const resolveInquiry = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id, res, "Invalid inquiry ID.")) return;
    const doc = await Inquiry.findById(req.params.id);
    if (!doc) return res.status(404).json({ success: false, message: "Inquiry not found." });
    const next = req.body?.isResolved !== undefined ? Boolean(req.body.isResolved) : !doc.isResolved;
    doc.isResolved = next;
    if (next && doc.status === "New") doc.status = "Replied";
    await doc.save();
    return res.json({ success: true, message: `Inquiry marked as ${next ? "Resolved" : "Pending"}`, inquiry: doc });
  } catch (err) {
    return sendServerError(res, "Failed to update inquiry status.", err);
  }
};

module.exports = { createInquiry, getInquiries, deleteInquiry, replyInquiry, resolveInquiry };
