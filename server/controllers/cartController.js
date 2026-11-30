const Cart = require("../models/cartModel");
const Recipe = require("../models/recipeModel");

const PORTION_PRICES = {
  "": (recipe) => recipe.price,
  Full: (recipe) => recipe.price,
  Half: (recipe) => recipe.halfPrice,
  Quarter: (recipe) => recipe.quarterPrice,
};

const formatCartItems = (items, recipes) => {
  const recipeById = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  return items.flatMap((item) => {
    const recipe = recipeById.get(item.recipeId);
    if (!recipe) return [];
    const portionSize = recipe.hasPortions ? (item.portionSize || "Full") : "";
    const price = PORTION_PRICES[portionSize]?.(recipe);
    if (!Number.isFinite(price) || price <= 0) return [];

    return [{
      id: recipe.id,
      _id: recipe._id,
      name: recipe.name,
      image: recipe.image,
      category: recipe.category,
      isVeg: recipe.isVeg,
      dietary: recipe.dietary,
      price,
      hasPortions: Boolean(recipe.hasPortions),
      portionSize,
      caloriesPerServing: recipe.caloriesPerServing ?? null,
      inStock: recipe.inStock,
      quantity: item.quantity,
    }];
  });
};

const getMyCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id }).lean();
    const items = cart?.items || [];
    const recipes = await Recipe.find({ id: { $in: items.map((item) => item.recipeId) } }).lean();
    return res.status(200).json({ success: true, items: formatCartItems(items, recipes) });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to load cart." });
  }
};

const saveMyCart = async (req, res) => {
  try {
    const requestedItems = req.body?.items;
    if (!Array.isArray(requestedItems) || requestedItems.length > 50) {
      return res.status(400).json({ success: false, message: "Cart items must be a list of up to 50 dishes." });
    }

    const normalized = new Map();
    for (const item of requestedItems) {
      const recipeId = Number(item?.id);
      const quantity = Number(item?.quantity);
      const portionSize = typeof item?.portionSize === "string" ? item.portionSize : "";
      if (!Number.isInteger(recipeId) || recipeId < 1 || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
        return res.status(400).json({ success: false, message: "Each cart item needs a valid dish and quantity (1–10)." });
      }
      if (!Object.prototype.hasOwnProperty.call(PORTION_PRICES, portionSize)) {
        return res.status(400).json({ success: false, message: "Invalid dish portion." });
      }
      const key = `${recipeId}:${portionSize}`;
      const existing = normalized.get(key);
      normalized.set(key, { recipeId, portionSize, quantity: Math.min(10, quantity + (existing?.quantity || 0)) });
    }

    const storedItems = [...normalized.values()];
    const recipes = await Recipe.find({ id: { $in: storedItems.map((item) => item.recipeId) } }).lean();
    if (recipes.length !== new Set(storedItems.map((item) => item.recipeId)).size) {
      return res.status(400).json({ success: false, message: "One or more dishes are no longer available." });
    }
    const recipeById = new Map(recipes.map((recipe) => [recipe.id, recipe]));
    for (const item of storedItems) {
      const recipe = recipeById.get(item.recipeId);
      const chosenPortion = recipe.hasPortions ? (item.portionSize || "Full") : "";
      if (chosenPortion === "Half" && recipe.halfPrice <= 0 || chosenPortion === "Quarter" && recipe.quarterPrice <= 0) {
        return res.status(400).json({ success: false, message: `The selected portion for ${recipe.name} is unavailable.` });
      }
      item.portionSize = chosenPortion;
    }

    const cart = await Cart.findOneAndUpdate(
      { userId: req.user._id },
      { $set: { items: storedItems } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();
    return res.status(200).json({ success: true, items: formatCartItems(cart.items, recipes) });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to save cart." });
  }
};

module.exports = { getMyCart, saveMyCart };
