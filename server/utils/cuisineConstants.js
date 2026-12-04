const INDIAN_CUISINES = [
  "indian", "north indian", "south indian", "punjabi", "awadhi", "mughlai", "rajasthani", "kashmiri",
  "himachali", "bihari", "gujarati", "maharashtrian", "goan", "chettinad", "kerala", "hyderabadi",
  "andhra", "karnataka", "bengali", "odisha", "assamese", "naga", "khasi / meghalaya", "kolkata street food", "indo-chinese",
];

const INDIAN_CUISINE_SET = new Set(INDIAN_CUISINES);

const countDishesForCategory = (categoryName, recipes) => {
  const target = String(categoryName || "").trim().toLowerCase();
  if (!target) return 0;

  return recipes.reduce((total, r) => {
    const cat = String(r.category || "").trim().toLowerCase();
    const cuis = String(r.cuisine || "").trim().toLowerCase();
    if (target === "indian") {
      return cat.includes("indian") || INDIAN_CUISINE_SET.has(cuis) ? total + 1 : total;
    }
    return cat === target || cuis === target ? total + 1 : total;
  }, 0);
};

module.exports = {
  INDIAN_CUISINES,
  countDishesForCategory,
};
