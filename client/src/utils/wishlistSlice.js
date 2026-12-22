import { createSlice } from "@reduxjs/toolkit";
import { readArrayStorage } from "./storage";

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: { item: readArrayStorage("wishlist") },
  reducers: {
    addWishlist: (state, action) => {
      if (!state.item.some((i) => i.id === action.payload.id)) state.item.push(action.payload);
    },
    removeWishlist: (state, action) => {
      state.item = state.item.filter((i) => i.id !== action.payload);
    },
    clearWishlist: (state) => {
      state.item = [];
    },
  },
});

export const { addWishlist, removeWishlist, clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
