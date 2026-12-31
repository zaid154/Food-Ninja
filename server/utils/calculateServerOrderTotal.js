const mongoose = require("mongoose");
const Recipe = require("../models/recipeModel");
const Settings = require("../models/settingsModel");

const toFiniteNonNegative = (value, fallback = 0) => {
  if (value === undefined || value === null || value === "") return fallback;
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : fallback;
};

const VALID_PORTIONS = new Set(["", "Full", "Half", "Quarter"]);

const parseCartRequests = (rawItems) => {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return { errorStatus: 400, errorMessage: "Order must include at least one item." };
  }
  if (rawItems.length > 50) {
    return { errorStatus: 400, errorMessage: "Order exceeds maximum allowed items (50)." };
  }

  const normalizedRequests = [];
  const numericIds = [];
  const objectIds = [];

  for (const item of rawItems) {
    if (!item || typeof item !== "object") {
      return { errorStatus: 400, errorMessage: "Invalid cart item format." };
    }

    const rawQty = item.quantity === undefined ? 1 : item.quantity;
    const qty = typeof rawQty === "boolean" ? NaN : Number(rawQty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 50) {
      return { errorStatus: 400, errorMessage: "Each item quantity must be an integer between 1 and 50." };
    }

    const portionSize = typeof item.portionSize === "string" ? item.portionSize.trim() : "";
    if (!VALID_PORTIONS.has(portionSize)) {
      return { errorStatus: 400, errorMessage: `Invalid portion size "${portionSize}".` };
    }

    const numId = item.id !== undefined && item.id !== null && typeof item.id !== "boolean" && item.id !== ""
      ? Number(item.id)
      : NaN;
    const mongoId = typeof item._id === "string" && mongoose.isValidObjectId(item._id)
      ? item._id
      : (typeof item.id === "string" && mongoose.isValidObjectId(item.id) ? item.id : null);

    if (Number.isInteger(numId) && numId > 0) {
      numericIds.push(numId);
    } else if (mongoId) {
      objectIds.push(mongoId);
    } else {
      return { errorStatus: 400, errorMessage: "Each item must reference a valid dish ID." };
    }

    normalizedRequests.push({
      numId: Number.isInteger(numId) && numId > 0 ? numId : null,
      objId: mongoId,
      qty,
      portionSize,
    });
  }

  return { normalizedRequests, numericIds, objectIds };
};

const resolveDishUnitPrice = (dish, requestedPortion) => {
  if (!dish.hasPortions) {
    return { unitPrice: Number(dish.price), finalPortion: "" };
  }

  const portion = requestedPortion || "Full";
  if (portion === "Full") return { unitPrice: Number(dish.price), finalPortion: "Full" };
  if (portion === "Half" && Number(dish.halfPrice) > 0) return { unitPrice: Number(dish.halfPrice), finalPortion: "Half" };
  if (portion === "Quarter" && Number(dish.quarterPrice) > 0) return { unitPrice: Number(dish.quarterPrice), finalPortion: "Quarter" };

  return { error: `Portion "${portion}" is not available for "${dish.name}".` };
};

const buildVerifiedItems = (normalizedRequests, dishes) => {
  const byNumId = new Map(dishes.map((d) => [d.id, d]));
  const byObjId = new Map(dishes.map((d) => [String(d._id), d]));

  const verifiedItems = [];
  let subtotal = 0;
  let itemCount = 0;

  for (const reqItem of normalizedRequests) {
    const dish = (reqItem.numId !== null && byNumId.get(reqItem.numId)) || (reqItem.objId && byObjId.get(reqItem.objId));
    if (!dish) return { errorStatus: 400, errorMessage: "One or more dishes in your cart no longer exist." };
    if (dish.inStock === false) return { errorStatus: 400, errorMessage: `"${dish.name}" is currently sold out.` };

    const { unitPrice, finalPortion, error } = resolveDishUnitPrice(dish, reqItem.portionSize);
    if (error) return { errorStatus: 400, errorMessage: error };
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return { errorStatus: 400, errorMessage: `Dish "${dish.name}" has an invalid price configuration.` };
    }

    subtotal += unitPrice * reqItem.qty;
    itemCount += reqItem.qty;

    verifiedItems.push({
      id: dish.id,
      _id: dish._id,
      name: dish.name,
      image: dish.image,
      category: dish.category,
      isVeg: dish.isVeg,
      dietary: dish.dietary,
      portionSize: finalPortion,
      hasPortions: Boolean(dish.hasPortions),
      price: unitPrice,
      caloriesPerServing: dish.caloriesPerServing ?? null,
      quantity: reqItem.qty,
    });
  }

  return { verifiedItems, subtotal, itemCount };
};

const computeOrderFees = (subtotal, settings) => {
  const freeDeliveryThreshold = toFiniteNonNegative(settings.freeDeliveryThreshold, 499);
  const deliveryFee = subtotal >= freeDeliveryThreshold ? 0 : toFiniteNonNegative(settings.deliveryFee, 30);
  const packagingFee = toFiniteNonNegative(settings.packagingFee, 15);
  const taxRate = Math.min(30, toFiniteNonNegative(settings.taxRate, 5));
  const includeDeliveryInTax = settings.deliveryTaxable !== false;
  const taxableAmount = subtotal + packagingFee + (includeDeliveryInTax ? deliveryFee : 0);
  const taxes = Number(((taxableAmount * taxRate) / 100).toFixed(2));
  const discount = 0; // Server-enforced; no client discounts accepted
  const total = Number(Math.max(0, subtotal + packagingFee + deliveryFee + taxes - discount).toFixed(2));

  return { deliveryFee, packagingFee, taxRate, taxes, discount, total };
};

const resolveItemPricing = async (rawItems) => {
  const parsed = parseCartRequests(rawItems);
  if (parsed.errorMessage) return parsed;

  const orClauses = [];
  if (parsed.numericIds.length > 0) orClauses.push({ id: { $in: parsed.numericIds } });
  if (parsed.objectIds.length > 0) orClauses.push({ _id: { $in: parsed.objectIds } });

  const dishes = await Recipe.find({ $or: orClauses }).lean();
  const built = buildVerifiedItems(parsed.normalizedRequests, dishes);
  if (built.errorMessage) return built;

  const settings = (await Settings.findOne({ key: "store_settings" }).lean()) || {};
  const minOrderValue = toFiniteNonNegative(settings.minOrderValue, 0);
  if (minOrderValue > 0 && built.subtotal < minOrderValue) {
    return {
      errorStatus: 400,
      errorMessage: `Minimum order value is ₹${minOrderValue}. Please add more dishes to proceed.`,
    };
  }

  const fees = computeOrderFees(built.subtotal, settings);
  if (!Number.isFinite(fees.total) || fees.total <= 0) {
    return { errorStatus: 400, errorMessage: "Calculated order total must be greater than zero." };
  }

  return { items: built.verifiedItems, itemCount: built.itemCount, subtotal: built.subtotal, ...fees, settings };
};

module.exports = { resolveItemPricing };
