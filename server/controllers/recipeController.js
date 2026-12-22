const Recipe = require("../models/recipeModel");
const { escapeRegex, isValidHttpUrl } = require("../middleware/securityMiddleware");
const { createCache } = require("../utils/cacheManager");
const { invalidateCategoryCache } = require("./categoryController");
const { INDIAN_CUISINES, SNACK_CATEGORIES, HEALTHY_NAME_REGEX } = require("../utils/cuisineConstants");
const { resolveIdOrNumericQuery, sendServerError } = require("../utils/controllerHelpers");

const recipeCache = createCache({ name: "recipes", maxEntries: 150, defaultTtlMs: 45_000 });
const SORTS = {
  price_asc: { effectivePrice: 1, id: 1 },
  price_desc: { effectivePrice: -1, id: -1 },
  rating: { rating: -1, id: -1 },
  rating_desc: { rating: -1, id: -1 },
};

const invalidateRecipeCaches = () => {
  recipeCache.invalidatePrefix("recipes:");
  recipeCache.invalidatePrefix("recipe:");
  invalidateCategoryCache();
};

const optNum = (v) => {
  if (v === "" || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

const toList = (v, sep = /[\n,]/) =>
  (Array.isArray(v) ? v : String(v || "").split(sep)).map((s) => String(s || "").trim()).filter(Boolean);

const badReq = (msg) => Object.assign(new Error(msg), { status: 400 });

const catFilter = (name) => {
  const lower = name.toLowerCase();
  if (lower === "indian") return [{ category: /indian/i }, { cuisine: { $in: INDIAN_CUISINES.map((c) => new RegExp(`^${escapeRegex(c)}$`, "i")) } }];
  if (lower === "snacks") return [{ category: { $in: SNACK_CATEGORIES.map((c) => new RegExp(`^${escapeRegex(c)}$`, "i")) } }];
  if (lower === "healthy") return [{ category: /^healthy$/i }, { category: { $nin: [/^desserts$/i, /^beverages$/i] }, name: HEALTHY_NAME_REGEX }];
  const rx = new RegExp(`^${escapeRegex(name)}$`, "i");
  return [{ category: rx }, { cuisine: rx }];
};

const parseDish = (b) => {
  const d = {};
  if (b.name !== undefined) {
    const name = String(b.name).trim();
    if (!name || name.length > 140) throw badReq("Dish name must be between 1 and 140 characters.");
    d.name = name;
  }
  if (b.category !== undefined) d.category = String(b.category).trim().slice(0, 60) || "Fast Food";
  if (b.price !== undefined) {
    const price = Number(b.price);
    if (!Number.isFinite(price) || price <= 0 || price > 100000) throw badReq("Dish price must be a positive number.");
    d.price = price;
  }
  if (b.image !== undefined) {
    const img = String(b.image).trim();
    if (!isValidHttpUrl(img, { allowEmpty: false })) throw badReq("Image must be a valid http:// or https:// URL.");
    d.image = img;
  }
  if (b.imageFit !== undefined) d.imageFit = b.imageFit === "contain" ? "contain" : "cover";
  if (b.isVeg !== undefined || b.dietary !== undefined) {
    d.isVeg = b.isVeg === undefined ? b.dietary !== "Non-Veg" : Boolean(b.isVeg);
    d.dietary = ["Veg", "Non-Veg", "Vegan"].includes(b.dietary) ? b.dietary : (d.isVeg ? "Veg" : "Non-Veg");
  }
  for (const k of ["caloriesPerServing", "proteinGrams", "carbsGrams", "fatGrams"]) {
    if (b[k] !== undefined) d[k] = optNum(b[k]);
  }
  for (const k of ["halfPrice", "quarterPrice", "originalPrice"]) {
    if (b[k] === undefined) continue;
    const val = Number(b[k] || 0);
    if (!Number.isFinite(val) || val < 0 || val > 100000) throw badReq(`${k} must be a non-negative number.`);
    d[k] = val;
  }
  if (b.hasPortions !== undefined) d.hasPortions = Boolean(b.hasPortions);
  if (b.servingInfo !== undefined) d.servingInfo = String(b.servingInfo).trim().slice(0, 200);
  if (b.deliveryTime !== undefined) d.deliveryTime = String(b.deliveryTime).trim().slice(0, 50) || "25-30 mins";
  if (b.cuisine !== undefined) d.cuisine = String(b.cuisine).trim().slice(0, 60) || "Indian";
  if (b.description !== undefined) d.description = String(b.description).trim().slice(0, 1500) || "Freshly made restaurant preparation.";
  if (b.inStock !== undefined) d.inStock = Boolean(b.inStock);
  if (b.ingredients !== undefined) d.ingredients = toList(b.ingredients, ",");
  if (b.keyFeatures !== undefined) d.keyFeatures = toList(b.keyFeatures);
  return d;
};

const getRecipes = async (req, res) => {
  try {
    const { page: rawPage, limit: rawLimit, category, search, sort, all, dietary, vegOnly } = req.query;
    const and = [];
    const q = typeof search === "string" ? search.trim().slice(0, 100) : "";
    const cats = typeof category === "string" && category.trim() && category.toLowerCase() !== "all"
      ? category.slice(0, 200).split(",").map((c) => c.trim()).filter(Boolean).slice(0, 20)
      : [];
    const rawDiet = typeof dietary === "string" ? dietary.trim().toLowerCase() : "";
    const diet = vegOnly === "true" || rawDiet === "veg" || rawDiet === "pure-veg" ? "veg" : (rawDiet === "non-veg" || rawDiet === "nonveg" ? "non-veg" : "all");

    if (cats.length) and.push({ $or: cats.flatMap(catFilter) });
    if (q) {
      const rx = new RegExp(escapeRegex(q), "i");
      and.push({ $or: [{ name: rx }, { category: rx }, { cuisine: rx }, { description: rx }] });
    }
    if (diet === "veg") and.push({ isVeg: { $ne: false }, dietary: { $ne: "Non-Veg" } });
    if (diet === "non-veg") and.push({ $or: [{ isVeg: false }, { dietary: "Non-Veg" }] });

    const filter = and.length === 1 ? and[0] : (and.length > 1 ? { $and: and } : {});
    const sortKey = typeof sort === "string" && Object.hasOwn(SORTS, sort) ? sort : "default";
    const isPrice = sortKey === "price_asc" || sortKey === "price_desc";
    const sortObj = SORTS[sortKey] || { id: -1 };
    const isAll = all === "true";
    const page = isAll ? 1 : Math.max(1, parseInt(rawPage, 10) || 1);
    const limit = isAll ? 500 : Math.min(24, Math.max(1, parseInt(rawLimit, 10) || 12));
    const catKey = [...cats].map((c) => c.toLowerCase()).sort().join(",") || "all";
    const cacheKey = `recipes:${q ? `s=${q.toLowerCase()}:` : ""}c=${catKey}:d=${diet}:sort=${sortKey}:all=${isAll}:p=${page}:l=${limit}`;

    const loadPage = (skip, take) => {
      if (!isPrice) return Recipe.find(filter).sort(sortObj).skip(skip).limit(take).lean();
      // Match DishCard's starting price ("From ₹XX") when sorting portioned dishes
      return Recipe.aggregate([
        { $match: filter },
        {
          $addFields: {
            effectivePrice: {
              $cond: {
                if: { $eq: ["$hasPortions", true] },
                then: { $min: ["$price", { $cond: [{ $gt: ["$halfPrice", 0] }, "$halfPrice", "$price"] }, { $cond: [{ $gt: ["$quarterPrice", 0] }, "$quarterPrice", "$price"] }] },
                else: "$price",
              },
            },
          },
        },
        { $sort: sortObj },
        ...(skip > 0 ? [{ $skip: skip }] : []),
        { $limit: take },
        { $project: { effectivePrice: 0 } },
      ]);
    };

    const payload = await recipeCache.getOrLoad(cacheKey, async () => {
      if (isAll) {
        const recipes = await loadPage(0, 500);
        return { success: true, recipes, foods: recipes, pagination: { currentPage: 1, limit: recipes.length, totalItems: recipes.length, totalPages: 1 } };
      }
      const [totalItems, recipes] = await Promise.all([Recipe.countDocuments(filter), loadPage((page - 1) * limit, limit)]);
      return { success: true, recipes, foods: recipes, pagination: { currentPage: page, limit, totalItems, totalPages: Math.ceil(totalItems / limit) || 1 } };
    }, q ? { ttlMs: 10_000 } : undefined);

    return res.json(payload);
  } catch (err) {
    return sendServerError(res, "Failed to fetch food items", err);
  }
};

const getRecipe = async (req, res) => {
  try {
    const query = resolveIdOrNumericQuery(req.params.id);
    if (!query) return res.status(404).json({ message: "Food item not found." });
    const key = query.id !== undefined ? `recipe:id:${query.id}` : `recipe:_id:${query._id}`;
    let recipe = recipeCache.get(key);
    if (recipe === undefined) {
      recipe = await Recipe.findOne(query).lean();
      if (recipe) recipeCache.set(key, recipe);
    }
    if (!recipe) return res.status(404).json({ message: "Food item not found." });
    return res.json(recipe);
  } catch (err) {
    return sendServerError(res, "Failed to fetch food item", err);
  }
};

const addRecipe = async (req, res) => {
  try {
    const { name, price, image } = req.body || {};
    if (!name || price === undefined || !image) return res.status(400).json({ message: "Name, price and image are required." });
    const payload = parseDish(req.body);
    const last = await Recipe.findOne().sort({ id: -1 });
    const food = await Recipe.create({
      id: last ? Number(last.id) + 1 : 1,
      rating: 4.8,
      reviewCount: 0,
      instructions: ["Prepared fresh on order", "Packed hygienically in spill-proof box", "Delivered hot to your doorstep"],
      ...payload,
    });
    invalidateRecipeCaches();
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
    const food = await Recipe.findOneAndUpdate(query, { $set: parseDish(req.body || {}) }, { returnDocument: "after" });
    if (!food) return res.status(404).json({ message: "Dish not found" });
    invalidateRecipeCaches();
    return res.json({ message: "Dish updated successfully!", food });
  } catch (err) {
    if (err.status) return res.status(err.status).json({ message: err.message });
    return sendServerError(res, "Failed to update dish", err);
  }
};

const updateRecipeStock = async (req, res) => {
  try {
    const query = resolveIdOrNumericQuery(req.params.id);
    const doc = query ? await Recipe.findOne(query) : null;
    if (!doc) return res.status(404).json({ message: "Dish not found" });
    doc.inStock = req.body?.inStock !== undefined ? Boolean(req.body.inStock) : !doc.inStock;
    await doc.save();
    invalidateRecipeCaches();
    return res.json({ message: `Dish is now ${doc.inStock ? "In Stock" : "Sold Out"}`, dish: doc, food: doc });
  } catch (err) {
    return sendServerError(res, "Failed to update stock status", err);
  }
};

const deleteRecipe = async (req, res) => {
  try {
    const query = resolveIdOrNumericQuery(req.params.id);
    const deleted = query ? await Recipe.findOneAndDelete(query) : null;
    if (!deleted) return res.status(404).json({ message: "Dish not found" });
    invalidateRecipeCaches();
    return res.json({ message: "Dish deleted successfully!" });
  } catch (err) {
    return sendServerError(res, "Failed to delete dish", err);
  }
};

module.exports = { getRecipes, getRecipe, addRecipe, updateRecipe, updateRecipeStock, deleteRecipe, invalidateRecipeCaches };
