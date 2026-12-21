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
const stripeRoute = require("./routes/stripe");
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
app.use(express.json());
app.use("/api/auth", authRoute);
app.use("/api/users", userRoute);
app.use("/api/products", productRoute);
app.use("/api/carts", cartRoute);
app.use("/api/orders", orderRoute);
app.use("/api/checkout", stripeRoute);
app.use("/api", notFound);
app.use(errorHandler);

app.listen(process.env.PORT || 5000, () => {
  console.log("Backend server is running!");
});
