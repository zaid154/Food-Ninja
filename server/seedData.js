const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const connectDb = require("./config/connectionDb");

const Recipe = require("./models/recipeModel");
const User = require("./models/userModel");
const Review = require("./models/reviewModel");
const Order = require("./models/orderModel");
const Category = require("./models/categoryModel");

const defaultCategories = require("./data/categories200");

dotenv.config({ path: path.resolve(__dirname, ".env") });

const loadAllDishes = () => {
  const partFiles = [
    "./data/dishesPart1.js",
    "./data/dishesPart2.js",
    "./data/dishesPart3.js",
    "./data/dishesPart4.js",
  ];

  const allDishes = [];
  for (const relativePath of partFiles) {
    const fullPath = path.resolve(__dirname, relativePath);
    if (fs.existsSync(fullPath)) {
      const part = require(fullPath);
      if (Array.isArray(part)) {
        allDishes.push(...part);
      }
    }
  }
  return allDishes;
};

const buildSeedUsers = async () => {
  const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "";
  const demoCustomerPassword = process.env.SEED_USER_PASSWORD || crypto.randomBytes(16).toString("hex");
  const hashedDemoPassword = await bcrypt.hash(demoCustomerPassword, 12);

  const users = [
    { name: "Mohd Zaid", email: "zaid@foodninja.com", password: hashedDemoPassword, role: "user", phone: "9999201255", address: "B-13/2, Street No-07, Delhi NCR - 110094" },
    { name: "Sara Khan", email: "sara@foodninja.com", password: hashedDemoPassword, role: "user", phone: "9876543210", address: "Flat 204, Lotus Heights, Indirapuram, Ghaziabad - 201014" },
  ];

  if (adminEmail && adminPassword) {
    const hashedAdminPassword = await bcrypt.hash(adminPassword, 12);
    users.unshift({
      name: "Store Administrator",
      email: adminEmail,
      password: hashedAdminPassword,
      role: "admin",
      phone: "9999201255",
      address: "Food Ninja HQ, Connaught Place, New Delhi - 110001",
    });
  }

  return users;
};

const seed = async () => {
  try {
    const mongoUri = process.env.CONNECTION_STRING || process.env.MONGO_URI;
    if (!mongoUri) throw new Error("No MongoDB connection string found in process.env.CONNECTION_STRING or MONGO_URI");

    const dishes = loadAllDishes();
    if (dishes.length === 0) {
      throw new Error("No dish data files found in server/data/");
    }

    console.log("Connecting to MongoDB Atlas...");
    await connectDb.connectMongoUri(mongoUri);

    const seedUsers = await buildSeedUsers();
    await User.deleteMany({});
    await User.insertMany(seedUsers);

    await Category.deleteMany({});
    await Category.insertMany(defaultCategories);

    await Recipe.deleteMany({});
    await Recipe.insertMany(dishes);

    await Review.deleteMany({});
    await Order.deleteMany({});

    console.log(`=======================================================`);
    console.log(`SEEDED SUCCESSFULLY!`);
    console.log(`- Dishes: ${dishes.length}`);
    console.log(`- Categories: ${defaultCategories.length}`);
    console.log(`- Users: ${seedUsers.length}`);
    console.log(`=======================================================`);
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

if (require.main === module) seed();
