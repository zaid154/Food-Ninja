const Category = require("../models/categoryModel");
const Recipe = require("../models/recipeModel");
const { escapeRegex, isValidHttpUrl } = require("../middleware/securityMiddleware");
const { sendServerError, validateObjectId } = require("../utils/controllerHelpers");

const slugify = (name) =>
  String(name || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const getCategories = async (req, res) => {
  try {
    const includeInactive = req.query.includeInactive === "true";
    const featured = req.query.featured === "true";
    const filter = includeInactive ? {} : { isActive: true };
    if (featured) filter.isFeatured = true;

    const [categoryList, counts] = await Promise.all([
      Category.find(filter).sort({ displayOrder: 1, createdAt: 1 }).lean(),
      Recipe.aggregate([{ $group: { _id: { $toLower: "$category" }, count: { $sum: 1 } } }]),
    ]);

    const countByName = new Map(counts.map((item) => [item._id, item.count]));
    const categories = categoryList.map((category) => ({
      ...category,
      dishCount: countByName.get(String(category.name || "").toLowerCase()) || 0,
    }));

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
    const exists = await Category.findOne({ name: new RegExp(`^${escapeRegex(cleanName)}$`, "i") });
    if (exists) {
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
      const orderNum = Number(displayOrder);
      if (!Number.isFinite(orderNum) || orderNum < 0) return res.status(400).json({ message: "Display order must be non-negative." });
      update.displayOrder = orderNum;
    }

    const category = await Category.findByIdAndUpdate(id, { $set: update }, { returnDocument: "after" });
    if (!category) return res.status(404).json({ message: "Category not found." });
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
    return res.json({ success: true, message: `Category "${deleted.name}" deleted successfully!` });
  } catch (err) {
    return sendServerError(res, "Failed to delete category", err);
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };
