const Recipe = require("../models/recipeModel");
const { escapeRegex, isValidHttpUrl } = require("../middleware/securityMiddleware");
const { resolveIdOrNumericQuery, sendServerError } = require("../utils/controllerHelpers");

const SORT_OPTIONS = {
  price_asc: { price: 1, id: 1 },
  price_desc: { price: -1, id: -1 },
  rating: { rating: -1, id: -1 },
  rating_desc: { rating: -1, id: -1 },
};

const toOptionalNumber = (value) => {
  if (value === "" || value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : null;
};

const toStringList = (value, separator = /[\n,]/) => {
  const items = Array.isArray(value) ? value : String(value || "").split(separator);
  return items.map((item) => String(item || "").trim()).filter(Boolean);
};

const createBadRequestError = (message) => Object.assign(new Error(message), { status: 400 });

// Builds MongoDB filter for category, pure-veg, and instant text search.
const buildDishFilter = ({ category, search, dietary, vegOnly }) => {
  const conditions = [];

  if (typeof category === "string" && category.trim() && category.toLowerCase() !== "all") {
    const categoryNames = category.slice(0, 200).split(",").map((c) => c.trim()).filter(Boolean);
    const categoryRegexes = categoryNames.map((name) => new RegExp(`^${escapeRegex(name)}$`, "i"));
    conditions.push({ $or: [{ category: { $in: categoryRegexes } }, { cuisine: { $in: categoryRegexes } }] });
  }

  if (typeof search === "string" && search.trim()) {
    const trimmed = search.trim().slice(0, 100);
    const escaped = escapeRegex(trimmed);
    const nameRegex = new RegExp(escaped, "i");
    const wordStartRegex = new RegExp(`\\b${escaped}`, "i");
    conditions.push({
      $or: [
        { name: nameRegex },
        { category: wordStartRegex },
        { cuisine: wordStartRegex },
        { description: wordStartRegex },
      ],
    });
  }

  const normalizedDiet = typeof dietary === "string" ? dietary.trim().toLowerCase() : "";
  if (vegOnly === "true" || normalizedDiet === "veg" || normalizedDiet === "pure-veg") {
    conditions.push({ isVeg: { $ne: false }, dietary: { $ne: "Non-Veg" } });
  } else if (normalizedDiet === "non-veg" || normalizedDiet === "nonveg") {
    conditions.push({ $or: [{ isVeg: false }, { dietary: "Non-Veg" }] });
  }

  if (conditions.length === 0) return {};
  return conditions.length === 1 ? conditions[0] : { $and: conditions };
};

// Validates and normalizes admin dish form fields for create/update.
const parseDishPayload = (body) => {
  const dishData = {};

  if (body.name !== undefined) {
    const name = String(body.name).trim();
    if (!name || name.length > 140) throw createBadRequestError("Dish name must be between 1 and 140 characters.");
    dishData.name = name;
  }
  if (body.category !== undefined) dishData.category = String(body.category).trim().slice(0, 60) || "Fast Food";
  if (body.price !== undefined) {
    const price = Number(body.price);
    if (!Number.isFinite(price) || price <= 0 || price > 100000) throw createBadRequestError("Dish price must be a positive number.");
    dishData.price = price;
  }
  if (body.image !== undefined) {
    const imageUrl = String(body.image).trim();
    if (!isValidHttpUrl(imageUrl, { allowEmpty: false })) throw createBadRequestError("Image must be a valid http:// or https:// URL.");
    dishData.image = imageUrl;
  }
  if (body.imageFit !== undefined) dishData.imageFit = body.imageFit === "contain" ? "contain" : "cover";

  if (body.isVeg !== undefined || body.dietary !== undefined) {
    dishData.isVeg = body.isVeg === undefined ? body.dietary !== "Non-Veg" : Boolean(body.isVeg);
    dishData.dietary = ["Veg", "Non-Veg", "Vegan"].includes(body.dietary) ? body.dietary : (dishData.isVeg ? "Veg" : "Non-Veg");
  }

  for (const field of ["caloriesPerServing", "proteinGrams", "carbsGrams", "fatGrams"]) {
    if (body[field] !== undefined) dishData[field] = toOptionalNumber(body[field]);
  }
  for (const field of ["halfPrice", "quarterPrice", "originalPrice"]) {
    if (body[field] === undefined) continue;
    const amount = Number(body[field] || 0);
    if (!Number.isFinite(amount) || amount < 0 || amount > 100000) throw createBadRequestError(`${field} must be a non-negative number.`);
    dishData[field] = amount;
  }

  if (body.hasPortions !== undefined) dishData.hasPortions = Boolean(body.hasPortions);
  if (body.servingInfo !== undefined) dishData.servingInfo = String(body.servingInfo).trim().slice(0, 200);
  if (body.deliveryTime !== undefined) dishData.deliveryTime = String(body.deliveryTime).trim().slice(0, 50) || "25-30 mins";
  if (body.cuisine !== undefined) dishData.cuisine = String(body.cuisine).trim().slice(0, 60) || "Indian";
  if (body.description !== undefined) dishData.description = String(body.description).trim().slice(0, 1500) || "Freshly made restaurant preparation.";
  if (body.inStock !== undefined) dishData.inStock = Boolean(body.inStock);
  if (body.ingredients !== undefined) dishData.ingredients = toStringList(body.ingredients, ",");
  if (body.keyFeatures !== undefined) dishData.keyFeatures = toStringList(body.keyFeatures);

  return dishData;
};

const scoreSearchMatch = (dish, rawTerm) => {
  const term = String(rawTerm || "").trim().toLowerCase();
  if (!term) return 0;
  const escaped = escapeRegex(term);
  const wordStart = new RegExp(`\\b${escaped}`, "i");
  const name = String(dish.name || "");
  const category = String(dish.category || "");
  const cuisine = String(dish.cuisine || "");
  const description = String(dish.description || "");

  let score = 0;
  if (name.toLowerCase().startsWith(term)) score += 120;
  else if (wordStart.test(name)) score += 90;
  else if (name.toLowerCase().includes(term)) score += 45;

  if (wordStart.test(category)) score += 30;
  if (wordStart.test(cuisine)) score += 25;
  if (wordStart.test(description)) score += 15;
  return score;
};

// GET /api/recipes - Lists dishes with search, category, pure-veg filter, sorting, and pagination.
const getRecipes = async (req, res) => {
  try {
    const { page: rawPage, limit: rawLimit, sort, all, search } = req.query;
    const filter = buildDishFilter(req.query);
    const sortOrder = SORT_OPTIONS[sort] || { id: -1 };
    const hasSearch = typeof search === "string" && search.trim().length > 0;
    const useRelevanceSort = hasSearch && (!sort || sort === "recommended");

    if (all === "true") {
      let recipes = await Recipe.find(filter).sort(sortOrder).limit(500).lean();
      if (useRelevanceSort) {
        recipes.sort((a, b) => scoreSearchMatch(b, search) - scoreSearchMatch(a, search) || (b.id || 0) - (a.id || 0));
      }
      return res.json({
        success: true,
        recipes,
        foods: recipes,
        pagination: { currentPage: 1, limit: recipes.length, totalItems: recipes.length, totalPages: 1 },
      });
    }

    const page = Math.max(1, parseInt(rawPage, 10) || 1);
    const limit = Math.min(24, Math.max(1, parseInt(rawLimit, 10) || 12));
    const skip = (page - 1) * limit;

    if (useRelevanceSort) {
      const matched = await Recipe.find(filter)
        .select("-instructions -ingredients -keyFeatures")
        .sort(sortOrder)
        .limit(500)
        .lean();
      matched.sort((a, b) => scoreSearchMatch(b, search) - scoreSearchMatch(a, search) || (b.id || 0) - (a.id || 0));
      const totalItems = matched.length;
      const recipes = matched.slice(skip, skip + limit);
      return res.json({
        success: true,
        recipes,
        foods: recipes,
        pagination: { currentPage: page, limit, totalItems, totalPages: Math.ceil(totalItems / limit) || 1 },
      });
    }

    const [totalItems, recipes] = await Promise.all([
      Recipe.countDocuments(filter),
      Recipe.find(filter)
        .select("-instructions -ingredients -keyFeatures")
        .sort(sortOrder)
        .skip(skip)
        .limit(limit)
        .lean(),
    ]);

    return res.json({
      success: true,
      recipes,
      foods: recipes,
      pagination: { currentPage: page, limit, totalItems, totalPages: Math.ceil(totalItems / limit) || 1 },
    });
  } catch (err) {
    return sendServerError(res, "Failed to fetch food items", err);
  }
};

const getRecipe = async (req, res) => {
  try {
    const query = resolveIdOrNumericQuery(req.params.id);
    if (!query) return res.status(404).json({ message: "Food item not found." });

    const recipe = await Recipe.findOne(query).lean();
    if (!recipe) return res.status(404).json({ message: "Food item not found." });
    return res.json(recipe);
  } catch (err) {
    return sendServerError(res, "Failed to fetch food item", err);
  }
};

const addRecipe = async (req, res) => {
  try {
    const { name, price, image } = req.body || {};
    if (!name || price === undefined || !image) {
      return res.status(400).json({ message: "Name, price and image are required." });
    }

    const payload = parseDishPayload(req.body);
    const lastDish = await Recipe.findOne().sort({ id: -1 });
    const food = await Recipe.create({
      id: lastDish ? Number(lastDish.id) + 1 : 1,
      rating: 4.8,
      reviewCount: 0,
      instructions: ["Prepared fresh on order", "Packed hygienically in spill-proof box", "Delivered hot to your doorstep"],
      ...payload,
    });

    return res.status(201).json({ message: "Dish added successfully!", food });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    return sendServerError(res, "Failed to add dish", err);
  }
};

const updateRecipe = async (req, res) => {
  try {
    const query = resolveIdOrNumericQuery(req.params.id);
    if (!query) return res.status(404).json({ message: "Dish not found" });

    const food = await Recipe.findOneAndUpdate(query, { $set: parseDishPayload(req.body || {}) }, { returnDocument: "after" });
    if (!food) return res.status(404).json({ message: "Dish not found" });

    return res.json({ message: "Dish updated successfully!", food });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    return sendServerError(res, "Failed to update dish", err);
  }
};

const updateRecipeStock = async (req, res) => {
  try {
    const query = resolveIdOrNumericQuery(req.params.id);
    const dish = query ? await Recipe.findOne(query) : null;
    if (!dish) return res.status(404).json({ message: "Dish not found" });

    dish.inStock = req.body?.inStock !== undefined ? Boolean(req.body.inStock) : !dish.inStock;
    await dish.save();

    return res.json({ message: `Dish is now ${dish.inStock ? "In Stock" : "Sold Out"}`, dish, food: dish });
  } catch (err) {
    return sendServerError(res, "Failed to update stock status", err);
  }
};

const deleteRecipe = async (req, res) => {
  try {
    const query = resolveIdOrNumericQuery(req.params.id);
    const deleted = query ? await Recipe.findOneAndDelete(query) : null;
    if (!deleted) return res.status(404).json({ message: "Dish not found" });

    return res.json({ message: "Dish deleted successfully!" });
  } catch (err) {
    return sendServerError(res, "Failed to delete dish", err);
  }
};

module.exports = { getRecipes, getRecipe, addRecipe, updateRecipe, updateRecipeStock, deleteRecipe };
