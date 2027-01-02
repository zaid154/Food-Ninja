const Cart = require("../models/cartModel");
const Recipe = require("../models/recipeModel");

const PORTION_PRICE = {
  "": (r) => r.price,
  Full: (r) => r.price,
  Half: (r) => r.halfPrice,
  Quarter: (r) => r.quarterPrice,
};

const formatItems = (items, recipes) => {
  const byId = new Map(recipes.map((r) => [r.id, r]));
  return items.flatMap((it) => {
    const r = byId.get(it.recipeId);
    if (!r) return [];
    const portionSize = r.hasPortions ? it.portionSize || "Full" : "";
    const price = PORTION_PRICE[portionSize]?.(r);
    if (!Number.isFinite(price) || price <= 0) return [];
    return [{
      id: r.id, _id: r._id, name: r.name, image: r.image, category: r.category,
      isVeg: r.isVeg, dietary: r.dietary, price, hasPortions: Boolean(r.hasPortions),
      portionSize, portionLabels: r.portionLabels, caloriesPerServing: r.caloriesPerServing ?? null, inStock: r.inStock, quantity: it.quantity,
    }];
  });
};

const getMyCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id }).lean();
    const items = cart?.items || [];
    const recipes = await Recipe.find({ id: { $in: items.map((it) => it.recipeId) } }).lean();
    return res.json({ success: true, items: formatItems(items, recipes) });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to load cart." });
  }
};

const saveMyCart = async (req, res) => {
  try {
    const reqItems = req.body?.items;
    if (!Array.isArray(reqItems) || reqItems.length > 50) {
      return res.status(400).json({ success: false, message: "Cart items must be a list of up to 50 dishes." });
    }

    const merged = new Map();
    for (const it of reqItems) {
      const recipeId = Number(it?.id);
      const qty = Number(it?.quantity);
      const portionSize = typeof it?.portionSize === "string" ? it.portionSize : "";
      if (!Number.isInteger(recipeId) || recipeId < 1 || !Number.isInteger(qty) || qty < 1 || qty > 10) {
        return res.status(400).json({ success: false, message: "Each cart item needs a valid dish and quantity (1–10)." });
      }
      if (!Object.hasOwn(PORTION_PRICE, portionSize)) {
        return res.status(400).json({ success: false, message: "Invalid dish portion." });
      }
      const key = `${recipeId}:${portionSize}`;
      merged.set(key, { recipeId, portionSize, quantity: Math.min(10, qty + (merged.get(key)?.quantity || 0)) });
    }

    const items = [...merged.values()];
    const ids = items.map((it) => it.recipeId);
    const recipes = await Recipe.find({ id: { $in: ids } }).lean();
    if (recipes.length !== new Set(ids).size) {
      return res.status(400).json({ success: false, message: "One or more dishes are no longer available." });
    }

    const byId = new Map(recipes.map((r) => [r.id, r]));
    for (const it of items) {
      const r = byId.get(it.recipeId);
      const p = r.hasPortions ? it.portionSize || "Full" : "";
      if ((p === "Half" && r.halfPrice <= 0) || (p === "Quarter" && r.quarterPrice <= 0)) {
        return res.status(400).json({ success: false, message: `The selected portion for ${r.name} is unavailable.` });
      }
      it.portionSize = p;
    }

    const cart = await Cart.findOneAndUpdate(
      { userId: req.user._id },
      { $set: { items } },
      { returnDocument: "after", upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();
    return res.json({ success: true, items: formatItems(cart.items, recipes) });
  } catch {
    return res.status(500).json({ success: false, message: "Failed to save cart." });
  }
};

module.exports = { getMyCart, saveMyCart };
