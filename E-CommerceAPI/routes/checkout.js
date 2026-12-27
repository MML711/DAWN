const router = require("express").Router();
const Stripe = require("stripe");
const { verifyToken } = require("../middleware/verify");
const { sendError } = require("../middleware/errors");
const User = require("../models/User");
const {
  stripe,
  CheckoutError,
  createCheckoutSession,
  fulfillCheckout,
} = require("../payments");

// Where Stripe sends the customer back to: the store's address.
const storeUrl = (process.env.STORE_URL || "").trim().replace(/\/$/, "");

const isSessionId = (value) => typeof value === "string" && /^cs_(test|live)_\w+$/.test(value);

const checkoutFailed = (res, err) => {
  if (err instanceof CheckoutError) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err instanceof Stripe.errors.StripeError) {
    if (err.code === "resource_missing") {
      return res.status(404).json({ message: "Order not found." });
    }
    console.error(`Stripe ${err.type}: ${err.message}`);
    return res
      .status(502)
      .json({ message: "The payment service could not be reached. Please try again." });
  }
  sendError(res, err);
};

const paymentsReady = (req, res, next) => {
  if (!stripe || !storeUrl) {
    return res.status(503).json({ message: "Payments are not set up on this server." });
  }
  next();
};

// START: body { items: [{ productId, quantity, color, size }] }.
// Returns { url }: Stripe's payment page, for the store to send the customer to.
router.post("/session", verifyToken, paymentsReady, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(401).json({ message: "Please sign in again." });
    }
    const session = await createCheckoutSession({ user, items: req.body.items, storeUrl });
    res.status(201).json({ url: session.url });
  } catch (err) {
    checkoutFailed(res, err);
  }
});

// CONFIRM: the store's success page, with the session id Stripe put in its
// address. Saves the order if the webhook has not yet, and returns it.
// { status: "paid", order } | { status: "processing" } (a payment method that
// takes days to clear) | { status: "unpaid" } (checkout not finished).
router.post("/confirm", verifyToken, paymentsReady, async (req, res) => {
  if (!isSessionId(req.body.sessionId)) {
    return res.status(400).json({ message: "Invalid checkout session." });
  }
  try {
    const session = await stripe.checkout.sessions.retrieve(req.body.sessionId);
    // Only the customer who paid may see the order.
    if (session.client_reference_id !== req.user.id) {
      return res.status(404).json({ message: "Order not found." });
    }
    const order = await fulfillCheckout(session);
    if (order) return res.status(200).json({ status: "paid", order });
    res.status(200).json({ status: session.status === "complete" ? "processing" : "unpaid" });
  } catch (err) {
    checkoutFailed(res, err);
  }
});

// WEBHOOK: Stripe calls this when a checkout is paid, so the order is saved
// even if the customer never comes back to the store. Mounted in index.js
// before express.json(): the signature check needs the body exactly as sent.
const webhook = async (req, res) => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) {
    return res.status(503).json({ message: "Webhooks are not set up on this server." });
  }
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers["stripe-signature"], secret);
  } catch (err) {
    return res.status(400).json({ message: "Invalid signature." });
  }
  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    try {
      await fulfillCheckout(event.data.object.id);
    } catch (err) {
      // An error status makes Stripe retry later.
      console.error(`Could not save the order for ${event.data.object.id}:`, err.message);
      return res.status(500).json({ message: "Could not save the order." });
    }
  }
  res.status(200).json({ received: true });
};

module.exports = { router, webhook, storeUrl };
