const INDIAN_CUISINES = [
  "indian", "north indian", "south indian", "punjabi", "awadhi", "mughlai", "rajasthani", "kashmiri",
  "himachali", "bihari", "gujarati", "maharashtrian", "goan", "chettinad", "kerala", "hyderabadi",
  "andhra", "karnataka", "bengali", "odisha", "assamese", "naga", "khasi / meghalaya", "kolkata street food", "indo-chinese",
];

const INDIAN_CUISINE_SET = new Set(INDIAN_CUISINES);
const SNACK_CATEGORIES = ["snacks", "street food", "starters", "fast food", "appetizers"];
const SNACK_CATEGORY_SET = new Set(SNACK_CATEGORIES);
const HEALTHY_NAME_REGEX = /(salad|soup|steamed (?!rice)|idli|dhokla|khandvi|poha|moong dal chaat|neer dosa|dim sum|charcoal grilled)/i;

const matchesCategory = (categoryName, recipe) => {
  const target = String(categoryName || "").trim().toLowerCase();
  if (!target) return false;
  const cat = String(recipe.category || "").trim().toLowerCase();
  const cuis = String(recipe.cuisine || "").trim().toLowerCase();
  const name = String(recipe.name || "");

  if (target === "indian") return cat.includes("indian") || INDIAN_CUISINE_SET.has(cuis);
  if (target === "snacks") return SNACK_CATEGORY_SET.has(cat);
  if (target === "healthy") {
    return cat === "healthy" || (cat !== "desserts" && cat !== "beverages" && HEALTHY_NAME_REGEX.test(name));
  }
  return cat === target || cuis === target;
};

const countDishesForCategory = (categoryName, recipes) =>
  recipes.reduce((total, r) => (matchesCategory(categoryName, r) ? total + 1 : total), 0);

module.exports = {
  INDIAN_CUISINES,
  SNACK_CATEGORIES,
  HEALTHY_NAME_REGEX,
  countDishesForCategory,
};
