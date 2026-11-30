import { createSlice } from "@reduxjs/toolkit";
import { readArrayStorage, readStorage } from "./storage";

const getSavedCart = () => readStorage("loggedUser", null) ? [] : readArrayStorage("cart");

const MAX_QUANTITY_PER_ITEM = 10;
const getPortionKey = (item) => item.portionSize || (item.hasPortions ? "Full" : "");

const cartSlice = createSlice({
    name: "cart",

    initialState: {
        item: getSavedCart()
    },

    reducers: {
        addCart: (state, action) => {
            const existingItem = state.item.find(
                (item) => String(item.id) === String(action.payload.id) &&
                    getPortionKey(item) === getPortionKey(action.payload)
            );

            if (existingItem) {
                if (existingItem.quantity < MAX_QUANTITY_PER_ITEM) {
                    existingItem.quantity += 1;
                }
            } else {
                state.item.push({ ...action.payload, quantity: 1 });
            }
        },

        removeCart: (state, action) => {
            const target = typeof action.payload === "object" ? action.payload : { id: action.payload };
            const existingItem = state.item.find(
                (item) => String(item.id) === String(target.id) &&
                    (target.portionSize === undefined
                        ? true
                        : getPortionKey(item) === getPortionKey(target))
            );

            if (existingItem && existingItem.quantity > 1) {
                existingItem.quantity -= 1;
            } else {
                state.item = state.item.filter((item) => item !== existingItem);
            }
        },

        clearCart: (state) => {
            state.item = [];
        },

        replaceCart: (state, action) => {
            state.item = Array.isArray(action.payload) ? action.payload : [];
        }
    }
});

export const { addCart, removeCart, clearCart, replaceCart } = cartSlice.actions;

export default cartSlice.reducer;
