// Load .env first: some modules below read their settings as soon as they load.
require("dotenv").config();
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const authRoute = require("./routes/auth");
const userRoute = require("./routes/user");
const productRoute = require("./routes/product");
const orderRoute = require("./routes/order");
const cartRoute = require("./routes/cart");
const checkout = require("./routes/checkout");
const cors = require("cors");
const { notFound, errorHandler } = require("./middleware/errors");

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("DB Connection Successfull!"))
  .catch((err) => {
    console.log(err);
  });

// Behind a hosting provider's proxy (Render, for one), TRUST_PROXY=1 tells
// Express to take the visitor's address from the proxy's X-Forwarded-For
// header, so the sign-in limits count each visitor separately. Unset, Express
// trusts no proxy, so a visitor can't fake that header.
if (process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY));
}

// Browsers may call the API only from the store and the admin, listed in
// CLIENT_URLS (comma-separated, no trailing slash). Unset means no site may.
const clientUrls = (process.env.CLIENT_URLS || "")
  .split(",")
  .map((url) => url.trim().replace(/\/$/, ""))
  .filter(Boolean);
if (clientUrls.length === 0) {
  console.warn("CLIENT_URLS is not set: browsers will not be able to call the API.");
}
app.use(cors({ origin: clientUrls, methods: ["GET", "POST", "PUT", "DELETE"] }));

if (!process.env.STRIPE_KEY || !checkout.storeUrl) {
  console.warn("STRIPE_KEY or STORE_URL is not set: checkout is turned off.");
} else if (!process.env.STRIPE_WEBHOOK_SECRET) {
  console.warn(
    "STRIPE_WEBHOOK_SECRET is not set: an order is saved only when the customer returns to the store after paying."
  );
}
// Before express.json(): Stripe's signature covers the body exactly as sent.
app.post("/api/checkout/webhook", express.raw({ type: "application/json" }), checkout.webhook);

app.use(express.json());
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/products", productRoute);
app.use("/api/carts", cartRoute);
app.use("/api/orders", orderRoute);
app.use("/api/checkout", checkout.router);
app.use("/api", notFound);
app.use(errorHandler);

app.listen(process.env.PORT || 5000, () => {
  console.log("Backend server is running!");
});
