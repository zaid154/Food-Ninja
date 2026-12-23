const Razorpay = require("razorpay");
const crypto = require("crypto");
const Settings = require("../models/settingsModel");
const { getStoreStatus } = require("./settingsController");
const { resolveItemPricing } = require("../utils/calculateServerOrderTotal");
const { sendServerError } = require("../utils/controllerHelpers");

const keyId = () => process.env.RAZORPAY_KEY_ID || "";
const keySecret = () => process.env.RAZORPAY_KEY_SECRET || "";
const isRazorpayConfigured = () => Boolean(keyId() && keySecret() && !keyId().includes("placeholder") && !keyId().includes("YOUR_"));
const isDemoPaymentAllowed = () => !isRazorpayConfigured() && process.env.NODE_ENV !== "production";

const isSafeHexEqual = (expected, actual) => {
  if (typeof expected !== "string" || typeof actual !== "string") return false;
  if (!/^[a-f0-9]+$/i.test(actual) || expected.length !== actual.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(actual, "hex"));
  } catch {
    return false;
  }
};

const verifyRazorpayTransaction = async ({ razorpayOrderId, razorpayPaymentId, razorpaySignature, expectedAmountInPaise = null }) => {
  const orderId = typeof razorpayOrderId === "string" ? razorpayOrderId.trim() : "";
  const paymentId = typeof razorpayPaymentId === "string" ? razorpayPaymentId.trim() : "";
  const signature = typeof razorpaySignature === "string" ? razorpaySignature.trim() : "";
  if (!orderId || !paymentId || !signature) {
    return { ok: false, status: 400, message: "Missing required Razorpay payment verification fields." };
  }

  const expectedSignature = crypto.createHmac("sha256", keySecret()).update(`${orderId}|${paymentId}`).digest("hex");
  if (!isSafeHexEqual(expectedSignature, signature)) {
    return { ok: false, status: 400, message: "Invalid payment signature verification failed." };
  }

  try {
    const razorpayClient = new Razorpay({ key_id: keyId(), key_secret: keySecret() });
    const payment = await razorpayClient.payments.fetch(paymentId);

    if (!payment || payment.order_id !== orderId) {
      return { ok: false, status: 400, message: "Payment does not belong to the supplied order." };
    }
    if (payment.currency !== "INR") {
      return { ok: false, status: 400, message: "Invalid payment currency." };
    }
    if (!["captured", "authorized"].includes(payment.status)) {
      return { ok: false, status: 400, message: `Payment is not completed (status: ${payment.status || "unknown"}).` };
    }
    if (expectedAmountInPaise !== null && Number(payment.amount) !== Number(expectedAmountInPaise)) {
      return { ok: false, status: 400, message: "Paid amount does not match the server-calculated order total." };
    }

    return { ok: true, method: payment.method || "", payment };
  } catch {
    return { ok: false, status: 502, message: "Unable to confirm payment status with payment gateway." };
  }
};

const getPaymentKey = (_req, res) => {
  const configured = isRazorpayConfigured();
  res.json({ success: true, keyId: configured ? keyId() : (isDemoPaymentAllowed() ? "rzp_test_placeholder" : ""), configured });
};

const createPaymentOrder = async (req, res) => {
  try {
    if (req.user?.isBlocked) return res.status(403).json({ success: false, message: "This account is blocked and cannot place orders. Please contact the restaurant for help." });
    const { items, currency = "INR" } = req.body || {};
    if (currency !== "INR") return res.status(400).json({ success: false, message: "Only INR currency is supported." });

    const status = getStoreStatus((await Settings.findOne({ key: "store_settings" })) || new Settings());
    if (!status.isEffectiveOpen) return res.status(403).json({ success: false, message: status.effectiveClosedReason });

    const pricing = await resolveItemPricing(items);
    if (pricing.errorMessage) return res.status(pricing.errorStatus || 400).json({ success: false, message: pricing.errorMessage });
    const amount = Math.round(pricing.total * 100);

    if (isRazorpayConfigured()) {
      const rzp = new Razorpay({ key_id: keyId(), key_secret: keySecret() });
      const order = await rzp.orders.create({ amount, currency: "INR", receipt: `rcpt_${Date.now()}`, notes: { app: "Food Ninja", userId: String(req.user._id) } });
      return res.json({ success: true, order, key: keyId(), isDemo: false, calculatedTotal: pricing.total });
    }
    if (!isDemoPaymentAllowed()) return res.status(503).json({ success: false, message: "Online payment gateway is not configured on the server." });

    const now = Date.now();
    return res.json({
      success: true,
      order: { id: `order_demo_${now}`, entity: "order", amount, amount_paid: 0, amount_due: amount, currency: "INR", receipt: `rcpt_demo_${now}`, status: "created", created_at: Math.floor(now / 1000) },
      key: "rzp_test_placeholder",
      isDemo: true,
      calculatedTotal: pricing.total,
      message: "Running in local development demo mode without Razorpay keys.",
    });
  } catch (err) {
    const msg = process.env.NODE_ENV === "production" ? "Failed to create Razorpay order" : (err.description || err.message || "Failed to create Razorpay order");
    return sendServerError(res, msg, err);
  }
};

const verifyPaymentSignature = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, isDemo, items } = req.body || {};
    if (!isRazorpayConfigured()) {
      if (isDemoPaymentAllowed() && isDemo === true) {
        const paymentId = typeof razorpay_payment_id === "string" && razorpay_payment_id ? razorpay_payment_id : `pay_demo_${Date.now()}`;
        return res.json({ success: true, verified: true, isDemo: true, paymentId, method: "Demo/Test", message: "Demo payment verified successfully" });
      }
      return res.status(503).json({ success: false, verified: false, message: "Online payment gateway is not configured on the server." });
    }

    let expectedPaise = null;
    if (Array.isArray(items) && items.length > 0) {
      const pricing = await resolveItemPricing(items);
      if (pricing.errorMessage) return res.status(pricing.errorStatus || 400).json({ success: false, verified: false, message: pricing.errorMessage });
      expectedPaise = Math.round(pricing.total * 100);
    }

    const check = await verifyRazorpayTransaction({ razorpayOrderId: razorpay_order_id, razorpayPaymentId: razorpay_payment_id, razorpaySignature: razorpay_signature, expectedAmountInPaise: expectedPaise });
    if (!check.ok) return res.status(check.status).json({ success: false, verified: false, message: check.message });
    return res.json({ success: true, verified: true, paymentId: razorpay_payment_id, method: check.method, message: "Payment verified successfully" });
  } catch (err) {
    return sendServerError(res, "Payment verification failed", err, { verified: false });
  }
};

module.exports = { getPaymentKey, createPaymentOrder, verifyPaymentSignature, isRazorpayConfigured, isDemoPaymentAllowed, verifyRazorpayTransaction };
