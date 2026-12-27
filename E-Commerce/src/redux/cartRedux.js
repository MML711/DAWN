import { createSlice } from "@reduxjs/toolkit";

// Most of one item in a cart; checkout refuses more.
export const MAX_QUANTITY = 20;

// The same product in the same color and size is one line.
const sameLine = (a, b) =>
  a._id === b._id && (a.color || "") === (b.color || "") && (a.size || "") === (b.size || "");

const clamp = (quantity) => Math.min(MAX_QUANTITY, Math.max(1, quantity));

// Item count and total, recounted from the lines in cents so the total
// never drifts (0.1 + 0.2).
const recount = (state) => {
  state.quantity = state.products.reduce((sum, line) => sum + line.quantity, 0);
  state.total =
    state.products.reduce((sum, line) => sum + Math.round(line.price * 100) * line.quantity, 0) / 100;
};

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    products: [],
    quantity: 0,
    total: 0,
  },
  reducers: {
    addProduct: (state, action) => {
      const item = action.payload;
      const line = state.products.find((existing) => sameLine(existing, item));
      if (line) line.quantity = clamp(line.quantity + item.quantity);
      else state.products.push({ ...item, quantity: clamp(item.quantity) });
      recount(state);
    },
    // payload: { index, quantity }
    changeQuantity: (state, action) => {
      const line = state.products[action.payload.index];
      if (line) line.quantity = clamp(action.payload.quantity);
      recount(state);
    },
    // payload: index
    removeProduct: (state, action) => {
      state.products.splice(action.payload, 1);
      recount(state);
    },
    clearCart: (state) => {
      state.products = [];
      recount(state);
    },
  },
});

export const { addProduct, changeQuantity, removeProduct, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
