import { configureStore } from "@reduxjs/toolkit";
import cart from "./cartSlice";
import wishlist from "./wishlistSlice";
import orders from "./ordersSlice";
import { readStorage, writeStorage } from "./storage";

const appStore = configureStore({
  reducer: { cart, wishlist, orders },
});

appStore.subscribe(() => {
  const state = appStore.getState();
  if (!readStorage("loggedUser", null)) writeStorage("cart", state.cart.item);
  writeStorage("wishlist", state.wishlist.item);
  writeStorage("orders", state.orders.list);
});

export default appStore;
