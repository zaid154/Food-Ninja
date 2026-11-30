const mongoose = require("mongoose");

const cartItemSchema = new mongoose.Schema(
  {
    recipeId: { type: Number, required: true },
    portionSize: { type: String, default: "", enum: ["", "Full", "Half", "Quarter"] },
    quantity: { type: Number, required: true, min: 1, max: 10 },
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: { type: [cartItemSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Cart", cartSchema);
