import { createSlice } from "@reduxjs/toolkit";
import { readArrayStorage, readStorage } from "./storage";

const MAX_QTY = 10;
const portionKey = (item) => item.portionSize || (item.hasPortions ? "Full" : "");

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    item: readStorage("loggedUser", null) ? [] : readArrayStorage("cart"),
    loading: Boolean(readStorage("loggedUser", null)),
  },
  reducers: {
    addCart: (state, action) => {
      const found = state.item.find(
        (it) => String(it.id) === String(action.payload.id) && portionKey(it) === portionKey(action.payload)
      );
      if (found) {
        if (found.quantity < MAX_QTY) found.quantity += 1;
      } else {
        state.item.push({ ...action.payload, quantity: 1 });
      }
    },
    removeCart: (state, action) => {
      const target = typeof action.payload === "object" ? action.payload : { id: action.payload };
      const found = state.item.find(
        (it) =>
          String(it.id) === String(target.id) &&
          (target.portionSize === undefined || portionKey(it) === portionKey(target))
      );
      if (found && found.quantity > 1) found.quantity -= 1;
      else state.item = state.item.filter((it) => it !== found);
    },
    clearCart: (state) => {
      state.item = [];
    },
    replaceCart: (state, action) => {
      state.item = Array.isArray(action.payload) ? action.payload : [];
      state.loading = false;
    },
    setCartLoading: (state, action) => {
      state.loading = Boolean(action.payload);
    },
  },
});

export const { addCart, removeCart, clearCart, replaceCart, setCartLoading } = cartSlice.actions;
export default cartSlice.reducer;
