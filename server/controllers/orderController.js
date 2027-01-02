const Order = require("../models/orderModel");
const Settings = require("../models/settingsModel");
const { getStoreStatus } = require("./settingsController");
const { resolveItemPricing } = require("../utils/calculateServerOrderTotal");
const { buildOwnerFilter, resolveIdOrNumericQuery, sendServerError } = require("../utils/controllerHelpers");
const { isRazorpayConfigured, isDemoPaymentAllowed, verifyRazorpayTransaction } = require("./paymentController");

const STATUSES = ["Placed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];

const isOwner = (order, user) =>
  Boolean(order && user && (
    (order.userId && String(order.userId) === String(user._id)) ||
    (order.userEmail && user.email && order.userEmail.toLowerCase() === user.email.toLowerCase())
  ));

const getOrders = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.json({ orders: await Order.find(buildOwnerFilter(req.user)).sort({ createdAt: -1 }) });
    }
    const mail = typeof req.query.email === "string" ? req.query.email.trim().toLowerCase() : "";
    const filter = mail && mail !== "all" ? { userEmail: mail } : {};
    return res.json({ orders: await Order.find(filter).sort({ createdAt: -1 }) });
  } catch (err) {
    return sendServerError(res, "Failed to fetch orders", err);
  }
};

const getOrderById = async (req, res) => {
  try {
    const query = resolveIdOrNumericQuery(req.params.id);
    const order = query ? await Order.findOne(query) : null;
    if (!order) return res.status(404).json({ message: "Order not found." });
    if (req.user.role !== "admin" && !isOwner(order, req.user)) {
      return res.status(403).json({ message: "Forbidden: You can only view your own orders." });
    }
    return res.json({ order });
  } catch (err) {
    return sendServerError(res, "Failed to fetch order", err);
  }
};

const validateOrderInput = (body) => {
  const { customerName, phone, address, payment } = body || {};

  if (typeof customerName !== "string" || customerName.trim().length < 2 || customerName.trim().length > 100) {
    return { error: "Please provide a valid customer name (2–100 characters)." };
  }

  const cleanPhone = typeof phone === "string" ? phone.replace(/\D/g, "") : "";
  if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
    return { error: "Please provide a valid 10-digit Indian mobile number." };
  }

  if (typeof address !== "string" || address.trim().length < 5 || address.trim().length > 400) {
    return { error: "Please provide a complete delivery address." };
  }

  const paymentMode = typeof payment === "string" ? payment.trim() : "Cash on Delivery";
  if (!["Cash on Delivery", "Online Payment"].includes(paymentMode)) {
    return { error: "Invalid payment method." };
  }

  return { customerName: customerName.trim(), cleanPhone, address: address.trim(), paymentMode };
};

const verifyOnlinePayment = async (body, totalAmount) => {
  const razorpayOrderId = typeof body.razorpayOrderId === "string" ? body.razorpayOrderId.trim() : "";
  const razorpayPaymentId = typeof body.razorpayPaymentId === "string" ? body.razorpayPaymentId.trim() : "";
  const razorpaySignature = typeof body.razorpaySignature === "string" ? body.razorpaySignature.trim() : "";

  if (isRazorpayConfigured()) {
    const check = await verifyRazorpayTransaction({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      expectedAmountInPaise: Math.round(totalAmount * 100),
    });
    if (!check.ok) return { errorStatus: check.status, error: check.message };

    const alreadyUsed = await Order.findOne({ razorpayPaymentId }).select("_id").lean();
    if (alreadyUsed) {
      return { errorStatus: 409, error: "This payment reference has already been redeemed for an order." };
    }

    return { paymentStatus: "Paid", paymentMethod: check.method || "Online Payment", razorpayOrderId, razorpayPaymentId };
  }

  if (isDemoPaymentAllowed() && razorpayOrderId.startsWith("order_demo_") && razorpayPaymentId.startsWith("pay_demo_")) {
    return { paymentStatus: "Paid", paymentMethod: "Demo/Test", razorpayOrderId, razorpayPaymentId };
  }

  return { errorStatus: 400, error: "Valid verified online payment credentials are required." };
};

const createOrder = async (req, res) => {
  try {
    if (req.user.isBlocked) {
      return res.status(403).json({ message: "This account is blocked and cannot place orders. Please contact the restaurant for help." });
    }

    const input = validateOrderInput(req.body);
    if (input.error) return res.status(400).json({ message: input.error });

    const storeStatus = getStoreStatus((await Settings.findOne({ key: "store_settings" })) || new Settings());
    if (!storeStatus.isEffectiveOpen) return res.status(403).json({ message: storeStatus.effectiveClosedReason });

    const pricing = await resolveItemPricing(req.body?.items);
    if (pricing.errorMessage) return res.status(pricing.errorStatus || 400).json({ message: pricing.errorMessage });

    let paymentInfo = { paymentStatus: "Pending", paymentMethod: "Cash on Delivery", razorpayOrderId: "" };
    if (input.paymentMode === "Online Payment") {
      paymentInfo = await verifyOnlinePayment(req.body || {}, pricing.total);
      if (paymentInfo.error) return res.status(paymentInfo.errorStatus).json({ message: paymentInfo.error });
    }

    const order = await Order.create({
      id: Date.now() * 100 + Math.floor(Math.random() * 100),
      userId: req.user._id,
      userEmail: req.user.email,
      customerName: input.customerName,
      phone: input.cleanPhone,
      address: input.address,
      items: pricing.items,
      subtotal: pricing.subtotal,
      deliveryFee: pricing.deliveryFee,
      packagingFee: pricing.packagingFee,
      taxes: pricing.taxes,
      discount: pricing.discount,
      total: pricing.total,
      payment: input.paymentMode,
      paymentStatus: paymentInfo.paymentStatus,
      paymentMethod: paymentInfo.paymentMethod,
      razorpayOrderId: paymentInfo.razorpayOrderId,
      ...(paymentInfo.razorpayPaymentId ? { razorpayPaymentId: paymentInfo.razorpayPaymentId } : {}),
      razorpaySignature: "",
      estDelivery: pricing.itemCount > 4 ? "40–50 mins" : "25–30 mins",
      status: "Placed",
      date: new Date().toLocaleString("en-US", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true }),
    });

    return res.status(201).json({ message: "Order placed successfully!", order });
  } catch (err) {
    if (err?.code === 11000) return res.status(409).json({ message: "Duplicate order or payment ID detected." });
    return sendServerError(res, "Failed to create order", err);
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const query = resolveIdOrNumericQuery(req.params.id);
    if (!query) return res.status(404).json({ message: "Order not found." });

    const { status, cancelReason } = req.body || {};
    if (typeof status !== "string" || !STATUSES.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: ${STATUSES.join(", ")}` });
    }
    const cleanReason = typeof cancelReason === "string" ? cancelReason.trim().slice(0, 200) : "";

    const existing = await Order.findOne(query);
    if (!existing) return res.status(404).json({ message: "Order not found." });

    if (req.user.role === "admin") {
      const updateFields = { status };
      if (status === "Cancelled") {
        updateFields.cancelledBy = "admin";
        updateFields.cancelReason = cleanReason || "Cancelled by kitchen";
        updateFields.paymentStatus = existing.paymentStatus === "Paid" ? "Refund Initiated" : "Cancelled";
      } else {
        updateFields.cancelledBy = "";
        updateFields.cancelReason = "";
        if (status === "Delivered" && existing.paymentStatus === "Pending") {
          updateFields.paymentStatus = "Paid";
        } else if (existing.paymentStatus === "Cancelled") {
          updateFields.paymentStatus = "Pending";
        }
      }
      const order = await Order.findOneAndUpdate(query, updateFields, { returnDocument: "after", runValidators: true });
      return res.json({ message: "Order status updated!", order });
    }
    if (!isOwner(existing, req.user)) return res.status(403).json({ message: "Forbidden: You cannot modify another user's order." });
    if (status !== "Cancelled") return res.status(403).json({ message: "Forbidden: Only restaurant administrators can advance order fulfillment states." });
    if (existing.status !== "Placed") return res.status(400).json({ message: `Cannot cancel order once kitchen has marked it ${existing.status}.` });

    const customerCancelFields = {
      status: "Cancelled",
      cancelledBy: "customer",
      cancelReason: cleanReason || "Cancelled by customer",
      paymentStatus: existing.paymentStatus === "Paid" ? "Refund Initiated" : "Cancelled",
    };
    const order = await Order.findOneAndUpdate({ ...query, status: "Placed" }, customerCancelFields, { returnDocument: "after", runValidators: true });
    if (!order) return res.status(409).json({ message: "Order status changed before cancellation could complete." });
    return res.json({ message: "Order cancelled successfully.", order });
  } catch (err) {
    return sendServerError(res, "Failed to update order status", err);
  }
};

module.exports = { getOrders, getOrderById, createOrder, updateOrderStatus };
