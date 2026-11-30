import { configureStore } from "@reduxjs/toolkit";
import cartReducers from "./cartSlice";
import wishlistReducers from "./wishlistSlice";
import ordersReducers from "./ordersSlice";
import { readStorage, writeStorage } from "./storage";

const appStore = configureStore({
    reducer: {
        cart: cartReducers,
        wishlist: wishlistReducers,
        orders: ordersReducers
    }
});

appStore.subscribe(() => {
    const state = appStore.getState();
    if (!readStorage("loggedUser", null)) {
        writeStorage("cart", state.cart.item);
    }
    writeStorage("wishlist", state.wishlist.item);
    writeStorage("orders", state.orders.list);
});

export default appStore;
