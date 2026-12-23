const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    // The Stripe Checkout Session that paid for it. Unique, so an order is
    // saved once however many times its payment is confirmed. Sparse: orders
    // entered by hand have none.
    stripeSessionId: { type: String, unique: true, sparse: true },
    products: [
      {
        productId: {
          type: String,
        },
        // Title and unit price at the time of the order.
        title: { type: String },
        price: { type: Number },
        quantity: {
          type: Number,
          default: 1,
        },
        color: { type: String },
        size: { type: String },
      },
    ],
    amount: { type: Number, required: true },
    address: { type: Object, required: true },
    status: { type: String, default: "pending" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", OrderSchema);
