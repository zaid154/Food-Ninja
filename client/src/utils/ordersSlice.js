import { createSlice } from "@reduxjs/toolkit";
import { readArrayStorage } from "./storage";

const savedOrders = readArrayStorage("orders");

const ordersSlice = createSlice({
    name: "orders",

    initialState: {
        list: savedOrders
    },

    reducers: {

        addOrder: (state, action) => {
            state.list.unshift(action.payload);
        },

        cancelOrder: (state, action) => {
            const order = state.list.find((o) => o.id === action.payload);
            if (order && order.status === "Placed") {
                order.status = "Cancelled";
            }
        },

        clearOrders: (state) => {
            state.list = [];
        }
    }
});

export const { addOrder, cancelOrder, clearOrders } = ordersSlice.actions;

export default ordersSlice.reducer;
