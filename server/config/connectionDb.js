const dns = require("dns");
const mongoose = require("mongoose");

const connectMongoUri = async (uri) => {
  const options = { serverSelectionTimeoutMS: 8000 };
  try {
    return await mongoose.connect(uri, options);
  } catch (error) {
    const isDnsErr =
      error.code === "EREFUSED" ||
      error.code === "ECONNREFUSED" ||
      error.code === "ENOTFOUND" ||
      error.code === "ETIMEOUT" ||
      String(error.message).includes("querySrv");
    if (!isDnsErr) throw error;
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
    return mongoose.connect(uri, options);
  }
};

const connectDb = async () => {
  const uri = (process.env.MONGO_URI || "").trim();
  if (!uri) return console.error("Database connection failed: MONGO_URI is missing");

  try {
    await connectMongoUri(uri);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("Database connection failed:", error.message);
    const retry = setTimeout(connectDb, 5000);
    retry.unref?.();
  }
};

connectDb.connectMongoUri = connectMongoUri;
module.exports = connectDb;
