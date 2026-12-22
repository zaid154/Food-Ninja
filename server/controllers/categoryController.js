const Category = require("../models/categoryModel");
const Recipe = require("../models/recipeModel");
const { escapeRegex, isValidHttpUrl } = require("../middleware/securityMiddleware");
const { createCache } = require("../utils/cacheManager");
const { countDishesForCategory } = require("../utils/cuisineConstants");
const { sendServerError, validateObjectId } = require("../utils/controllerHelpers");

const catCache = createCache({ name: "categories", maxEntries: 16, defaultTtlMs: 90_000 });
const invalidateCategoryCache = () => catCache.invalidatePrefix("categories:");
const slugify = (name) => String(name || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const getCategories = async (req, res) => {
  try {
    const includeInactive = req.query.includeInactive === "true";
    const featured = req.query.featured === "true";
    const key = `categories:list:inactive=${includeInactive}:featured=${featured}`;

    const categories = await catCache.getOrLoad(key, async () => {
      const filter = includeInactive ? {} : { isActive: true };
      if (featured) filter.isFeatured = true;
      const [list, recipes] = await Promise.all([
        Category.find(filter).sort({ displayOrder: 1, createdAt: 1 }).lean(),
        Recipe.find({}, { name: 1, category: 1, cuisine: 1 }).lean(),
      ]);
      return list.map((c) => ({ ...c, dishCount: countDishesForCategory(c.name, recipes) }));
    });

    return res.json({ success: true, categories });
  } catch (err) {
    return sendServerError(res, "Failed to fetch categories", err);
  }
};

const createCategory = async (req, res) => {
  try {
    const { name, img, bg, description, displayOrder, isFeatured } = req.body || {};
    if (typeof name !== "string" || !name.trim() || name.trim().length > 60) {
      return res.status(400).json({ message: "Valid category name (1–60 characters) is required." });
    }
    if (img !== undefined && !isValidHttpUrl(img, { allowEmpty: true })) {
      return res.status(400).json({ message: "Category image must be a valid http:// or https:// URL." });
    }

    const cleanName = name.trim();
    if (await Category.findOne({ name: new RegExp(`^${escapeRegex(cleanName)}$`, "i") })) {
      return res.status(400).json({ message: `Category "${cleanName}" already exists.` });
    }

    const orderNum = displayOrder !== undefined ? Number(displayOrder) : (await Category.countDocuments()) + 1;
    const category = await Category.create({
      name: cleanName,
      slug: slugify(cleanName),
      img: typeof img === "string" ? img.trim() : "",
      bg: typeof bg === "string" ? bg.trim().slice(0, 60) : "bg-[#f4faee]",
      description: typeof description === "string" ? description.trim().slice(0, 300) : "",
      displayOrder: Number.isFinite(orderNum) && orderNum >= 0 ? orderNum : 0,
      isActive: true,
      isFeatured: Boolean(isFeatured),
    });

    invalidateCategoryCache();
    return res.status(201).json({ success: true, message: `Category "${cleanName}" created successfully!`, category });
  } catch (err) {
    return sendServerError(res, "Failed to create category", err);
  }
};

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    if (!validateObjectId(id, res, "Invalid category ID.")) return;

    const { name, isActive, displayOrder, isFeatured, img, bg, description } = req.body || {};
    if (img !== undefined && !isValidHttpUrl(img, { allowEmpty: true })) {
      return res.status(400).json({ message: "Category image must be a valid http:// or https:// URL." });
    }

    const update = {};
    if (typeof name === "string" && name.trim()) {
      update.name = name.trim().slice(0, 60);
      update.slug = slugify(update.name);
    }
    if (img !== undefined) update.img = String(img).trim();
    if (bg !== undefined) update.bg = String(bg).trim().slice(0, 60);
    if (description !== undefined) update.description = String(description).trim().slice(0, 300);
    if (isActive !== undefined) update.isActive = Boolean(isActive);
    if (isFeatured !== undefined) update.isFeatured = Boolean(isFeatured);
    if (displayOrder !== undefined) {
      const n = Number(displayOrder);
      if (!Number.isFinite(n) || n < 0) return res.status(400).json({ message: "Display order must be non-negative." });
      update.displayOrder = n;
    }

    const category = await Category.findByIdAndUpdate(id, { $set: update }, { returnDocument: "after" });
    if (!category) return res.status(404).json({ message: "Category not found." });
    invalidateCategoryCache();
    return res.json({ success: true, message: "Category updated successfully!", category });
  } catch (err) {
    return sendServerError(res, "Failed to update category", err);
  }
};

const deleteCategory = async (req, res) => {
  try {
    if (!validateObjectId(req.params.id, res, "Invalid category ID.")) return;
    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Category not found." });
    invalidateCategoryCache();
    return res.json({ success: true, message: `Category "${deleted.name}" deleted successfully!` });
  } catch (err) {
    return sendServerError(res, "Failed to delete category", err);
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory, invalidateCategoryCache };
