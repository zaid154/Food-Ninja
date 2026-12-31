const dotenv = require("dotenv");
const fs = require("fs");
const path = require("path");
const connectDb = require("./config/connectionDb");

const Recipe = require("./models/recipeModel");
const User = require("./models/userModel");
const Review = require("./models/reviewModel");
const Order = require("./models/orderModel");
const Category = require("./models/categoryModel");

const defaultCategories = require("./data/categories200");
const { buildSeedUsers } = require("./data/seedUsers");
const seedReviews = require("./data/seedReviews");
const { buildSeedOrders } = require("./data/seedOrders");

dotenv.config({ path: path.resolve(__dirname, ".env") });

const loadAllDishes = () => {
  const allDishes = [];
  for (const cat of defaultCategories) {
    const filePath = path.resolve(__dirname, "data", "dishes", `${cat.slug}.js`);
    if (fs.existsSync(filePath)) {
      const part = require(filePath);
      if (Array.isArray(part)) {
        allDishes.push(...part);
      }
    }
  }
  return allDishes;
};

const syncRecipeRatingsFromReviews = async () => {
  const ratingStats = await Review.aggregate([
    {
      $group: {
        _id: "$recipeId",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 1,
        avgRating: { $round: ["$avgRating", 1] },
        count: 1,
      },
    },
  ]);

  await Recipe.updateMany({}, { $set: { rating: 0, reviewCount: 0 } });
  if (ratingStats.length === 0) return 0;

  const bulkOps = ratingStats.map(({ _id, avgRating, count }) => ({
    updateOne: {
      filter: { id: _id },
      update: { $set: { rating: avgRating, reviewCount: count } },
    },
  }));
  const res = await Recipe.bulkWrite(bulkOps);
  return res.modifiedCount;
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
    const insertedUsers = await User.insertMany(seedUsers);

    await Category.deleteMany({});
    await Category.insertMany(defaultCategories);

    await Recipe.deleteMany({});
    await Recipe.insertMany(dishes);

    const seedOrders = buildSeedOrders({
      users: insertedUsers,
      dishes,
      reviews: seedReviews,
    });
    await Order.deleteMany({});
    await Order.insertMany(seedOrders);

    await Review.deleteMany({});
    await Review.insertMany(seedReviews);

    const syncedDishes = await syncRecipeRatingsFromReviews();

    console.log(`=======================================================`);
    console.log(`SEEDED SUCCESSFULLY!`);
    console.log(`- Dishes: ${dishes.length} (ratings synced for ${syncedDishes} dishes)`);
    console.log(`- Categories: ${defaultCategories.length}`);
    console.log(`- Users: ${insertedUsers.length}`);
    console.log(`- Orders: ${seedOrders.length}`);
    console.log(`- Reviews: ${seedReviews.length}`);
    console.log(`=======================================================`);
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

if (require.main === module) seed();
