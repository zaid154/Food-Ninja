const Review = require("../models/reviewModel");
const Recipe = require("../models/recipeModel");
const Order = require("../models/orderModel");
const { createCache } = require("../utils/cacheManager");
const { invalidateRecipeCaches } = require("./recipeController");
const { buildOwnerFilter, sendServerError } = require("../utils/controllerHelpers");

const reviewCache = createCache({ name: "reviews", maxEntries: 150, defaultTtlMs: 45_000 });

const calcRating = (list) => {
  const count = list.length;
  const avg = count ? Number((list.reduce((s, r) => s + r.rating, 0) / count).toFixed(1)) : null;
  return { count, avg };
};

const parseId = (raw, res) => {
  const id = Number(raw);
  if (Number.isInteger(id) && id > 0) return id;
  res.status(400).json({ success: false, message: "Invalid dish ID" });
  return null;
};

const getReviewsForRecipe = async (req, res) => {
  try {
    const recipeId = parseId(req.params.id, res);
    if (!recipeId) return;
    const payload = await reviewCache.getOrLoad(`reviews:${recipeId}`, async () => {
      const reviews = await Review.find({ recipeId }).sort({ createdAt: -1 }).lean();
      const { count, avg } = calcRating(reviews);
      return { success: true, count, averageRating: avg, reviews };
    });
    return res.json(payload);
  } catch (err) {
    return sendServerError(res, "Failed to fetch reviews", err);
  }
};

const checkReviewEligibility = async (req, res) => {
  try {
    const recipeId = parseId(req.params.id, res);
    if (!recipeId) return;
    if (!req.user) {
      return res.json({ success: true, eligible: false, reason: "not_logged_in", message: "Log in with your registered email to check review eligibility." });
    }

    const email = req.user.email.trim().toLowerCase();
    const owner = buildOwnerFilter(req.user);
    const [existing, delivered, pending] = await Promise.all([
      Review.findOne({ recipeId, userEmail: email }),
      Order.findOne({ ...owner, status: "Delivered", items: { $elemMatch: { id: recipeId } } }),
      Order.findOne({ ...owner, status: { $in: ["Placed", "Preparing", "Out for Delivery"] }, items: { $elemMatch: { id: recipeId } } }),
    ]);

    if (delivered) {
      return res.json({
        success: true,
        eligible: true,
        alreadyReviewed: Boolean(existing),
        orderId: delivered.id,
        message: existing ? "You have already reviewed this delivered dish." : "Verified Buyer: Order delivered! You are verified to write a review.",
      });
    }
    if (pending) {
      return res.json({
        success: true,
        eligible: false,
        reason: "order_pending",
        orderId: pending.id,
        message: `Your order #${pending.id} is currently ${pending.status}. Review will unlock once your order is Delivered!`,
      });
    }
    return res.json({ success: true, eligible: false, reason: "not_ordered", message: "Only verified customers who have ordered and received this dish can write a review." });
  } catch (err) {
    return sendServerError(res, "Failed to check review eligibility", err);
  }
};

const addReviewForRecipe = async (req, res) => {
  try {
    const recipeId = parseId(req.params.id, res);
    if (!recipeId) return;
    if (!await Recipe.findOne({ id: recipeId }).select("id").lean()) {
      return res.status(404).json({ success: false, message: "Dish not found." });
    }

    const { rating, comment } = req.body || {};
    const stars = Number(rating);
    if (!Number.isInteger(stars) || stars < 1 || stars > 5) return res.status(400).json({ success: false, message: "Rating must be a whole number between 1 and 5." });
    if (typeof comment !== "string" || comment.trim().length < 2 || comment.trim().length > 1000) return res.status(400).json({ success: false, message: "Review comment must be between 2 and 1000 characters." });

    const email = req.user.email.trim().toLowerCase();
    const delivered = await Order.findOne({ ...buildOwnerFilter(req.user), status: "Delivered", items: { $elemMatch: { id: recipeId } } }).select("id").lean();
    if (!delivered) {
      return res.status(403).json({ success: false, message: "Review blocked: Only authenticated customers whose order has been Delivered can write a review for this dish." });
    }
    if (await Review.findOne({ recipeId, userEmail: email }).select("_id").lean()) {
      return res.status(409).json({ success: false, message: "You have already submitted a review for this dish." });
    }

    const review = await Review.create({
      recipeId,
      userName: (req.user.name || email.split("@")[0] || "Verified Buyer").trim(),
      userEmail: email,
      rating: stars,
      comment: comment.trim(),
    });

    const { count, avg } = calcRating(await Review.find({ recipeId }).lean());
    await Recipe.findOneAndUpdate({ id: recipeId }, { rating: avg, reviewCount: count });
    reviewCache.invalidate(`reviews:${recipeId}`);
    invalidateRecipeCaches();

    return res.status(201).json({ success: true, message: "Review submitted successfully!", review, averageRating: avg, totalReviews: count });
  } catch (err) {
    return sendServerError(res, "Failed to submit review", err);
  }
};

module.exports = { getReviewsForRecipe, checkReviewEligibility, addReviewForRecipe };
