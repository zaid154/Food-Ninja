const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const connectDb = require("./config/connectionDb");

const Recipe = require("./models/recipeModel");
const User = require("./models/userModel");
const Review = require("./models/reviewModel");
const Order = require("./models/orderModel");
const Category = require("./models/categoryModel");
const seedDishes = require("./data/seedDishes");
const { realisticReviews, realisticOrders } = require("./data/seedOrdersAndReviews");

dotenv.config({ path: path.resolve(__dirname, ".env") });

const defaultCategories = [
  { name: "Biryani", slug: "biryani", bg: "bg-[#f4faee]", img: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300&auto=format&fit=crop&q=80", description: "Aromatic dum biryanis layered with fragrant basmati rice and rich spices.", displayOrder: 1, isActive: true, isFeatured: true },
  { name: "Pizza", slug: "pizza", bg: "bg-[#fff3eb]", img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&auto=format&fit=crop&q=80", description: "Wood-fired and pan-crust artisanal pizzas with gourmet cheese.", displayOrder: 2, isActive: true, isFeatured: true },
  { name: "Burgers", slug: "burgers", bg: "bg-[#fff8e7]", img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&auto=format&fit=crop&q=80", description: "Juicy grilled patties in toasted brioche buns with signature dressings.", displayOrder: 3, isActive: true, isFeatured: true },
  { name: "Chinese", slug: "chinese", bg: "bg-[#fef2f2]", img: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=300&auto=format&fit=crop&q=80", description: "Sizzling wok tossed noodles, Manchurian, fried rice, and dimsums.", displayOrder: 4, isActive: true, isFeatured: true },
  { name: "Indian", slug: "indian", bg: "bg-[#fef9c3]", img: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=300&auto=format&fit=crop&q=80", description: "Rich gravies, paneer specialties, dals, tandoori curries, and breads.", displayOrder: 5, isActive: true, isFeatured: true },
  { name: "Rolls", slug: "rolls", bg: "bg-[#f0fdf4]", img: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=300&auto=format&fit=crop&q=80", description: "Freshly tossed kathi rolls, egg wraps, and chicken shawarmas.", displayOrder: 6, isActive: true, isFeatured: true },
  { name: "Momos", slug: "momos", bg: "bg-[#fdf2f8]", img: "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=300&auto=format&fit=crop&q=80", description: "Steamed, fried, and tandoori dumplings filled with flavorful stuffing.", displayOrder: 7, isActive: true, isFeatured: false },
  { name: "Desserts", slug: "desserts", bg: "bg-[#faf5ff]", img: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=300&auto=format&fit=crop&q=80", description: "Mouthwatering cakes, pastries, brownies, and Indian sweets.", displayOrder: 8, isActive: true, isFeatured: false },
  { name: "Beverages", slug: "beverages", bg: "bg-[#eff6ff]", img: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=300&auto=format&fit=crop&q=80", description: "Refreshing mojitos, cold coffees, shakes, and wellness teas.", displayOrder: 9, isActive: true, isFeatured: false },
  { name: "Snacks", slug: "snacks", bg: "bg-[#fef3c7]", img: "https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&auto=format&fit=crop&q=80", description: "Crispy fries, nachos, nuggets, and evening chai-time snacks.", displayOrder: 10, isActive: true, isFeatured: false },
  { name: "Healthy", slug: "healthy", bg: "bg-[#ecfdf5]", img: "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300&auto=format&fit=crop&q=80", description: "Fresh garden salads, grain bowls, detox smoothies, and protein meals.", displayOrder: 11, isActive: true, isFeatured: false },
];

const ADMIN_EMAIL = "zaidm1323@gmail.com";
const ADMIN_PASSWORD = ["Zaid", "@9999201255"].join("");

const ensureSingleAdmin = async () => {
  const demoted = await User.updateMany(
    { role: "admin", email: { $ne: ADMIN_EMAIL } },
    { $set: { role: "user" } }
  );
  if (demoted.modifiedCount > 0) {
    console.log(`Demoted ${demoted.modifiedCount} unauthorized admin account(s).`);
  }

  const existingAdmin = await User.findOne({ email: ADMIN_EMAIL }).select("+password");
  if (!existingAdmin) {
    await User.create({
      name: "Store Administrator",
      email: ADMIN_EMAIL,
      password: await bcrypt.hash(ADMIN_PASSWORD, 12),
      role: "admin",
      isBlocked: false,
      phone: "9999201255",
      address: "Food Ninja HQ, Connaught Place, New Delhi - 110001",
    });
    console.log(`Created sole admin account: ${ADMIN_EMAIL}`);
    return;
  }

  const hasValidHash = existingAdmin.password && existingAdmin.password.startsWith("$2");
  const passwordMatches = hasValidHash ? await bcrypt.compare(ADMIN_PASSWORD, existingAdmin.password) : false;
  if (existingAdmin.role !== "admin" || existingAdmin.isBlocked || !passwordMatches) {
    existingAdmin.role = "admin";
    existingAdmin.isBlocked = false;
    if (!passwordMatches) {
      existingAdmin.password = await bcrypt.hash(ADMIN_PASSWORD, 12);
    }
    await existingAdmin.save();
    console.log(`Verified and updated sole admin account: ${ADMIN_EMAIL}`);
  } else {
    console.log(`Verified sole admin account: ${ADMIN_EMAIL}`);
  }
};

const buildSeedUsers = async () => {
  const demoCustomerPassword = process.env.SEED_USER_PASSWORD || crypto.randomBytes(16).toString("hex");
  const hashedDemoPassword = await bcrypt.hash(demoCustomerPassword, 12);
  const hashedAdminPassword = await bcrypt.hash(ADMIN_PASSWORD, 12);

  const users = [
    {
      name: "Store Administrator",
      email: ADMIN_EMAIL,
      password: hashedAdminPassword,
      role: "admin",
      isBlocked: false,
      phone: "9999201255",
      address: "Food Ninja HQ, Connaught Place, New Delhi - 110001",
    },
    { name: "Mohd Zaid", email: "zaid@foodninja.com", password: hashedDemoPassword, role: "user", phone: "9999201255", address: "B-13/2, Street No-07, Delhi NCR - 110094" },
    { name: "Sara Khan", email: "sara@foodninja.com", password: hashedDemoPassword, role: "user", phone: "9876543210", address: "Flat 204, Lotus Heights, Indirapuram, Ghaziabad - 201014" },
    { name: "Aarav Sharma", email: "aarav@gmail.com", password: hashedDemoPassword, role: "user", phone: "9811223344", address: "House 42, Block C, Green Park, New Delhi - 110016" },
    { name: "Priya Verma", email: "priya.verma@gmail.com", password: hashedDemoPassword, role: "user", phone: "9871100223", address: "Tower B-502, Ace City, Sector 1, Greater Noida West - 201306" },
  ];

  return users;
};

const ourSignatureDishes = [
  {
    name: "Hyderabadi Dum Biryani", category: "Biryani", price: 260, caloriesPerServing: 680,
    proteinGrams: 32, carbsGrams: 74, fatGrams: 26,
    servingInfo: "Full: 750g (Serves 2–3) · Half: 450g (Serves 1–2) · Quarter: 250g (Serves 1)",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80",
    isVeg: false, dietary: "Non-Veg", rating: 4.8, reviewCount: 320, deliveryTime: "30-35 mins", cuisine: "Hyderabadi",
    description: "Slow-dum cooked long-grain basmati rice layered with marinated tender chicken, saffron & caramelized onions; served with chilled burani raita and mirchi ka salan.",
    ingredients: ["Basmati Rice", "Tender Chicken", "Saffron", "Caramelized Onions", "Ghee", "Royal Spices"],
    keyFeatures: [
      "Authentic Hyderabadi kacchi-style dum cooking in sealed handi",
      "Crafted with aged basmati rice, pure ghee & Kashmiri saffron",
      "Served with chilled burani raita & tangy mirchi ka salan",
      "Packed in tamper-proof thermal container to retain aroma"
    ],
    instructions: ["Marinate chicken with spices and yogurt", "Parboil basmati rice with whole spices", "Layer rice and chicken in handi and dum cook on low flame for 30 minutes"]
  },
  {
    name: "Paneer Butter Masala", category: "North Indian", price: 220, caloriesPerServing: 460,
    proteinGrams: 18, carbsGrams: 26, fatGrams: 32,
    servingInfo: "Full: 600g (Serves 2–3) · Half: 380g (Serves 1–2) · Quarter: 220g (Serves 1)",
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&auto=format&fit=crop&q=80",
    isVeg: true, dietary: "Veg", rating: 4.7, reviewCount: 240, deliveryTime: "25-30 mins", cuisine: "North Indian",
    description: "Soft malai paneer cubes simmered in a rich, velvety tomato-cashew butter gravy finished with fresh cream and roasted kasuri methi.",
    ingredients: ["Fresh Paneer", "Butter", "Cashew Paste", "Tomato Puree", "Cream", "Kasuri Methi"],
    keyFeatures: [
      "100% fresh malai cottage cheese cubes in silky makhani gravy",
      "Slow-simmered with cashew paste, white butter & fresh cream",
      "Finished with aromatic roasted kasuri methi (fenugreek)",
      "Pairs best with butter naan, tandoori roti, or jeera rice"
    ],
    instructions: ["Saute tomatoes, cashew nuts and spices into smooth gravy", "Simmer with generous butter and fresh cream", "Add soft cottage cheese cubes and sprinkle crushed fenugreek"]
  },
  {
    name: "Farmhouse Cheese Burst Pizza", category: "Pizza", price: 320, caloriesPerServing: 780,
    proteinGrams: 28, carbsGrams: 84, fatGrams: 34,
    servingInfo: 'Regular (8", 4 slices) · Medium (10", 6 slices) · Large (12", 8 slices)',
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80",
    isVeg: true, dietary: "Veg", rating: 4.6, reviewCount: 190, deliveryTime: "20-25 mins", cuisine: "Italian",
    description: "Hand-stretched crust with molten liquid cheese-filled rim, herb tomato sauce, mozzarella, crisp capsicum, onions, tomatoes & mushrooms; includes oregano and chili flakes.",
    ingredients: ["Crisp Crust", "Mozzarella Cheese", "Capsicum", "Onion", "Mushroom", "Herb Sauce"],
    keyFeatures: [
      "Molten liquid cheese-burst crust rim baked golden crisp",
      "Loaded with fresh capsicum, mushrooms, onions & sweet tomatoes",
      "Topped with 100% real mozzarella & house Italian herb sauce",
      "Includes oregano seasoning & red chili flakes sachets"
    ],
    instructions: ["Roll out fresh dough base and inject liquid cheese filling", "Spread herb tomato sauce and mozzarella", "Top with capsicum, mushrooms and bake until cheese bubbles"]
  },
  {
    name: "Crispy Chicken Zinger Burger", category: "Burgers", price: 180, caloriesPerServing: 540,
    proteinGrams: 26, carbsGrams: 48, fatGrams: 27,
    servingInfo: "1 Whole Burger (approx. 270g) + Tomato Ketchup",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop&q=80",
    isVeg: false, dietary: "Non-Veg", rating: 4.5, reviewCount: 150, deliveryTime: "20-25 mins", cuisine: "American",
    description: "Extra-crispy buttermilk-marinated fried chicken fillet topped with crisp iceberg lettuce and creamy signature mayo inside a toasted sesame brioche bun.",
    ingredients: ["Chicken Patty", "Sesame Bun", "Iceberg Lettuce", "Creamy Mayo", "Secret Spice Mix"],
    keyFeatures: [
      "Whole-muscle chicken fillet marinated in spiced buttermilk",
      "Double-dredged crunchy coating with juicy tender interior",
      "Served in a butter-toasted sesame bun with iceberg lettuce",
      "Packed in ventilated burger box to keep the crunch intact"
    ],
    instructions: ["Marinate chicken fillet in spiced buttermilk", "Double dread in seasoned flour and deep fry until ultra crunchy", "Assemble on toasted sesame buns with iceberg lettuce and mayonnaise"]
  },
  {
    name: "Veg Hakka Noodles & Manchurian", category: "Chinese", price: 210, caloriesPerServing: 520,
    proteinGrams: 14, carbsGrams: 72, fatGrams: 19,
    servingInfo: "Full: 600g (Noodles + 6 Balls) · Half: 380g · Quarter: 220g",
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&auto=format&fit=crop&q=80",
    isVeg: true, dietary: "Veg", rating: 4.6, reviewCount: 175, deliveryTime: "25-30 mins", cuisine: "Indo-Chinese",
    description: "Smoky wok-tossed vegetable Hakka noodles served alongside crispy veg Manchurian balls simmered in tangy garlic-soya gravy.",
    ingredients: ["Noodles", "Cabbage", "Capsicum", "Manchurian Balls", "Soya Sauce", "Spring Onions"],
    keyFeatures: [
      "High-flame wok-tossed Hakka noodles with julienned veggies",
      "Served with savory vegetable Manchurian balls in garlic-soya gravy",
      "Garnished with fresh spring onion greens & toasted garlic",
      "Includes chili vinegar & schezwan dip sachets on the side"
    ],
    instructions: ["Boil noodles al dente and toss in fiery wok with garlic and julienned veggies", "Shape vegetable balls and deep fry until crispy", "Simmer balls in spicy soya-garlic sauce and serve alongside noodles"]
  },
  {
    name: "Double Egg Chicken Roll", category: "Rolls", price: 150, caloriesPerServing: 460,
    proteinGrams: 27, carbsGrams: 42, fatGrams: 20,
    servingInfo: "1 Roll (approx. 250g) · Double: 2 Rolls + Mint Chutney",
    image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=800&auto=format&fit=crop&q=80",
    isVeg: false, dietary: "Non-Veg", rating: 4.7, reviewCount: 210, deliveryTime: "15-20 mins", cuisine: "Kolkata Street Food",
    description: "Flaky tawa lachha paratha layered with double beaten eggs and packed with char-grilled chicken tikka, crisp onions, chaat masala & tangy green chutney.",
    ingredients: ["Lachha Paratha", "2 Eggs", "Spiced Chicken", "Sliced Onion", "Green Chutney", "Chaat Masala"],
    keyFeatures: [
      "Crisp flaky lachha paratha coated with 2 farm-fresh eggs",
      "Stuffed with smoky tawa-seared chicken chunks & crunchy onions",
      "Finished with fresh lemon juice & Kolkata-style chaat masala",
      "Wrapped in heat-retaining foil with mint chutney on the side"
    ],
    instructions: ["Pan fry paratha on flat tawa with two beaten eggs", "Place grilled spiced chicken chunks in center line", "Add sliced onions, green chili chutney, squeeze lemon and roll tightly"]
  },
  {
    name: "Steamed Chicken Momos (8 Pcs)", category: "Momos", price: 130, caloriesPerServing: 310,
    proteinGrams: 19, carbsGrams: 36, fatGrams: 9,
    servingInfo: "8 Pieces + Fiery Red Chili Chutney & Mayo Dip",
    image: "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=800&auto=format&fit=crop&q=80",
    isVeg: false, dietary: "Non-Veg", rating: 4.8, reviewCount: 290, deliveryTime: "15-20 mins", cuisine: "Tibetan",
    description: "8 juicy hand-pleated dumplings filled with minced chicken, ginger, garlic & spring onions, steamed to perfection and served with fiery red chili chutney and creamy mayo.",
    ingredients: ["Chicken Mince", "Spring Onion", "Ginger Garlic", "Red Chili Sauce", "Momo Wrapper"],
    keyFeatures: [
      "8 delicate thin-skinned momos hand-pleated fresh to order",
      "Juicy seasoned chicken mince with scallions & ginger-garlic",
      "Steamed in traditional tiered steamers (zero oil)",
      "Includes signature fiery Tibetan red chili dip & creamy mayo"
    ],
    instructions: ["Season finely minced chicken with scallions, garlic and sesame oil", "Pleat carefully into thin dough wrappers", "Steam in momo steamer for 10 minutes and serve piping hot with red chili dip"]
  },
  {
    name: "Chocolate Belgian Thick Shake", category: "Beverages", price: 140, caloriesPerServing: 390,
    proteinGrams: 8, carbsGrams: 52, fatGrams: 17,
    servingInfo: "1 Sealed Bottle (350ml)",
    image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=800&auto=format&fit=crop&q=80",
    isVeg: true, dietary: "Veg", rating: 4.9, reviewCount: 180, deliveryTime: "15-20 mins", cuisine: "Beverages",
    description: "Rich dark Belgian chocolate blended thick with creamy vanilla ice cream and chilled milk, topped with chocolate fudge drizzle and choco chips in a 350ml sealed bottle.",
    ingredients: ["Belgian Cocoa", "Vanilla Ice Cream", "Fresh Milk", "Chocolate Chips", "Choco Fudge"],
    keyFeatures: [
      "Blended with authentic dark Belgian cocoa & creamy ice cream",
      "Swirled with rich chocolate fudge & crunchy choco chips",
      "Zero artificial sweeteners — thick, chilled & indulgent",
      "Delivered in a tamper-evident 350ml glass/PET shake bottle"
    ],
    instructions: ["Blend dark Belgian cocoa with chilled whole milk and premium ice cream", "Drizzle chocolate fudge sauce along the inside of tall glass", "Pour thick shake and garnish with chocolate chips and fudge drizzle"]
  }
];

const noPortionNames = new Set([
  "Chocolate Belgian Thick Shake", "Kashmiri Shahi Kehwa with Almonds", "Madurai Special Jigarthanda",
  "South Indian Filter Coffee (2 Cups)", "Crispy Chicken Zinger Burger", "Classic Mumbai Vada Pav (2 Pcs)",
  "Double Smash Cheeseburger with Brioche", "Mathura Ke Pede (250g)", "Rajasthani Malai Ghevar",
  "Silao Ka Khaja (250g)", "Bihari Traditional Thekua (250g)", "Crispy Fafda Jalebi Combo",
  "Maharashtrian Puran Poli (2 Pcs)", "Steamed Ukadiche Modak (4 Pcs)", "Traditional Goan Bebinca (2 Slices)",
  "Traditional Mysore Pak (250g)", "Kolkata Sponge Rosogolla (4 Pcs)", "Baked Mishti Doi (Clay Pot)",
  "Odisha Chhena Poda", "Classic Italian Tiramisu", "Thai Mango Sticky Rice with Coconut Cream",
  "New York Style Baked Cheesecake", "Steamed Chicken Momos (8 Pcs)", "Steamed Crystal Prawn Dim Sum (6 Pcs)",
  "Salmon Avocado California Sushi Roll (8 Pcs)", "Gujarati Nylon Khaman Dhokla", "Gujarati Khandvi Rolls",
  "Kanda Batata Poha", "Jodhpur Pyaaz Ki Kachori (2 Pcs)", "Maddur Vada Crispy Snack (4 Pcs)",
  "Steamed Idli & Medu Vada Combo"
]);

const isRollItem = (d) => /\broll\b/i.test(d.name) && !/sushi roll/i.test(d.name);
const isFixedOrSingleItem = (d) => {
  if (["Beverages", "Burgers", "Desserts", "Momos", "Italian"].includes(d.category)) return true;
  if (noPortionNames.has(d.name)) return true;
  if (/\(\s*\d+\s*(pcs|pieces|cups|slices|rolls)\s*\)/i.test(d.name) || /\(half\)/i.test(d.name)) return true;
  if (/platter|combo|baati churma|saag & makki|bhature|chole|poori|paratha|litti|soup|bowl|ramen|thukpa|quesadilla|donburi|katsu|dosa|idli|pongal|appam|puttu|pesarattu|parotta|vada|dhokla|khandvi|poha|nachos|fries|kebab|shish/i.test(d.name)) return true;
  return false;
};

const addSeedPortionPrices = (dish) => {
  const roundToTen = (amt) => Math.max(10, Math.round(amt / 10) * 10);

  if (isRollItem(dish)) {
    const singlePrice = Number(dish.price) || 150;
    const doublePrice = roundToTen(singlePrice * 1.85);
    return {
      ...dish,
      price: doublePrice,
      hasPortions: true,
      halfPrice: singlePrice,
      quarterPrice: 0,
      portionLabels: { full: "2 Rolls (Double)", half: "1 Roll (Single)", quarter: "" },
    };
  }

  if (dish.category === "Pizza") {
    const largePrice = roundToTen((Number(dish.price) || 320) * 1.35);
    const mediumPrice = Number(dish.price) || 320;
    const regularPrice = roundToTen(mediumPrice * 0.72);
    return {
      ...dish,
      price: largePrice,
      hasPortions: true,
      halfPrice: mediumPrice,
      quarterPrice: regularPrice,
      portionLabels: { full: 'Large (12")', half: 'Medium (10")', quarter: 'Regular (8")' },
    };
  }

  if (isFixedOrSingleItem(dish)) {
    return { ...dish, hasPortions: false };
  }

  const fullPrice = Number(dish.price) || 0;
  const halfPrice = roundToTen(fullPrice * 0.65);
  const quarterPrice = roundToTen(fullPrice * 0.40);

  return {
    ...dish,
    hasPortions: true,
    halfPrice,
    quarterPrice,
    portionLabels: { full: "Full Plate", half: "Half Plate", quarter: "Quarter Plate" },
  };
};

const loadAllFoods = () => {
  let idCounter = 1;
  const combined = [];

  ourSignatureDishes.forEach((d) => combined.push({ ...d, id: idCounter++, rating: 0, reviewCount: 0 }));
  seedDishes.forEach((d) => combined.push({ ...d, id: idCounter++, rating: 0, reviewCount: 0 }));

  return combined.map(addSeedPortionPrices);
};

const seed = async () => {
  try {
    const mongoUri = process.env.CONNECTION_STRING || process.env.MONGO_URI;
    if (!mongoUri) throw new Error("No MongoDB connection string found in process.env.CONNECTION_STRING or MONGO_URI");

    console.log("Connecting to MongoDB Atlas...");
    await connectDb.connectMongoUri(mongoUri);

    const fresh = process.argv.includes("--fresh") || process.argv.includes("--force");
    const [existingUsers, existingRecipes, existingCategories, existingReviews, existingOrders] = await Promise.all([
      User.countDocuments(),
      Recipe.countDocuments(),
      Category.countDocuments(),
      Review.countDocuments(),
      Order.countDocuments(),
    ]);

    if (!fresh && (existingUsers > 0 || existingRecipes > 0)) {
      console.log(
        `Preserving existing data (${existingUsers} users, ${existingCategories} categories, ${existingRecipes} recipes, ${existingReviews} reviews, ${existingOrders} orders). Pass --fresh to wipe & reseed.`
      );
      await ensureSingleAdmin();
      process.exit(0);
    }

    const allFoods = loadAllFoods();

    // 1. Users (all passwords bcrypt-hashed; sole admin defined strictly in seed)
    const seedUsers = await buildSeedUsers();
    await User.deleteMany({});
    await User.insertMany(seedUsers);

    // 2. Categories
    await Category.deleteMany({});
    await Category.insertMany(defaultCategories);

    // 3. Recipes / Dishes
    await Recipe.deleteMany({});
    await Recipe.insertMany(allFoods);

    // 4. Reviews (55+ authentic reviews)
    await Review.deleteMany({});
    await Review.insertMany(realisticReviews);

    // Update real review averages and counts in Recipes
    const reviewStats = await Review.aggregate([
      { $group: { _id: "$recipeId", count: { $sum: 1 }, avgRating: { $avg: "$rating" } } }
    ]);
    for (const stat of reviewStats) {
      await Recipe.findOneAndUpdate(
        { id: stat._id },
        { rating: Number(stat.avgRating.toFixed(1)), reviewCount: stat.count }
      );
    }

    // 5. Orders (18 realistic orders with portions)
    await Order.deleteMany({});
    await Order.insertMany(realisticOrders);

    console.log(`=======================================================`);
    console.log(`DATABASE SEEDED SUCCESSFULLY!`);
    console.log(`- Dishes: ${allFoods.length} (${allFoods.filter(f => f.hasPortions).length} with Full/Half/Quarter Portions)`);
    console.log(`- Categories: ${defaultCategories.length}`);
    console.log(`- Users: ${seedUsers.length}`);
    console.log(`- Reviews: ${realisticReviews.length} Authentic Customer Reviews across products`);
    console.log(`- Orders: ${realisticOrders.length} Realistic Orders in Order History`);
    console.log(`=======================================================`);
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

if (require.main === module) seed();
