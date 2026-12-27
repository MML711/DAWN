// Payments with Stripe Checkout: the customer pays on Stripe's own page, so
// card details never reach this server. Prices always come from the database;
// the browser only says which products, how many, and in which color and size.
const Stripe = require("stripe");
const Product = require("./models/Product");
const Order = require("./models/Order");

const stripe = process.env.STRIPE_KEY ? new Stripe(process.env.STRIPE_KEY) : null;

const MAX_LINES = 50; // different items in one checkout
const MAX_QUANTITY = 20; // of one item
const MIN_TOTAL_CENTS = 50; // Stripe's smallest charge in USD
// Countries the store ships to. Stripe needs an explicit list.
const SHIP_TO = ["US", "CA", "GB", "IE", "FR", "DE", "NL", "BE", "ES", "IT", "SE", "DK", "AU", "NZ"];

// A problem with the cart the customer can fix; the message is shown as is.
class CheckoutError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

const isObjectId = (value) => typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
const isHttpsUrl = (value) => typeof value === "string" && /^https:\/\/\S+$/.test(value);

// The color or size the customer picked: one the product offers, or empty
// when it offers none (an order for a shirt with no size can't be sent).
const chosenOption = (value, options, what, title) => {
  if (value === undefined || value === null || value === "") {
    if ((options || []).length > 0) {
      throw new CheckoutError(
        `Please choose a ${what} for "${title}": remove it from your cart and add it again.`
      );
    }
    return "";
  }
  if (typeof value !== "string" || !(options || []).includes(value)) {
    throw new CheckoutError(`"${title}" does not come in that ${what}.`);
  }
  return value;
};

// Turns the cart from the browser, [{ productId, quantity, color, size }],
// into Stripe line items priced from the database.
const buildLineItems = async (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new CheckoutError("Your cart is empty.");
  }
  if (items.length > MAX_LINES) {
    throw new CheckoutError(`A checkout can hold at most ${MAX_LINES} different items.`);
  }
  if (!items.every((item) => isObjectId(item?.productId))) {
    throw new CheckoutError("Your cart has an item that is not in the shop.");
  }
  const products = await Product.find({ _id: { $in: items.map((item) => item.productId) } });
  const byId = new Map(products.map((product) => [String(product._id), product]));

  const lineItems = items.map((item) => {
    const product = byId.get(item.productId);
    if (!product) {
      throw new CheckoutError("An item in your cart is no longer sold. Please remove it.");
    }
    const { title } = product;
    if (!product.inStock) {
      throw new CheckoutError(`"${title}" is out of stock. Please remove it from your cart.`);
    }
    if (!(product.price > 0)) {
      throw new CheckoutError(`"${title}" has no price yet, so it cannot be bought.`);
    }
    const { quantity } = item;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw new CheckoutError(`The quantity of "${title}" must be between 1 and ${MAX_QUANTITY}.`);
    }
    const color = chosenOption(item.color, product.color, "color", title);
    const size = chosenOption(item.size, product.size, "size", title);
    const details = [color && `Color: ${color}`, size && `Size: ${size}`].filter(Boolean).join(", ");
    return {
      quantity,
      price_data: {
        currency: "usd",
        unit_amount: Math.round(product.price * 100),
        product_data: {
          name: title,
          ...(details && { description: details }),
          // Stripe shows only images it can download.
          ...(isHttpsUrl(product.img) && { images: [product.img] }),
          // Read back when the order is saved.
          metadata: { productId: String(product._id), color, size },
        },
      },
    };
  });

  const total = lineItems.reduce((sum, line) => sum + line.price_data.unit_amount * line.quantity, 0);
  if (total < MIN_TOTAL_CENTS) {
    throw new CheckoutError("The smallest order we can take is $0.50.");
  }
  return lineItems;
};

// Starts a Stripe Checkout Session for a signed-in customer and returns it.
// Its url is Stripe's payment page.
const createCheckoutSession = async ({ user, items, storeUrl }) =>
  stripe.checkout.sessions.create({
    mode: "payment",
    line_items: await buildLineItems(items),
    client_reference_id: String(user._id),
    customer_email: user.email,
    shipping_address_collection: { allowed_countries: SHIP_TO },
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: 0, currency: "usd" },
          display_name: "Free shipping",
        },
      },
    ],
    success_url: `${storeUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${storeUrl}/cart`,
  });

// Saves the order for a Checkout Session once it is paid; returns the order,
// or null while it is not. Stripe's guide: this runs from both the webhook and
// the store's success page, possibly at the same time, so it must be safe to
// run more than once. Orders are unique by session id: the second run finds
// the first one's order (or loses the race to save it, and then finds it).
const fulfillCheckout = async (sessionOrId) => {
  const session =
    typeof sessionOrId === "string"
      ? await stripe.checkout.sessions.retrieve(sessionOrId)
      : sessionOrId;
  if (session.payment_status === "unpaid") return null;

  const existing = await Order.findOne({ stripeSessionId: session.id });
  if (existing) return existing;

  // What Stripe actually charged, so later price changes don't alter the order.
  const lineItems = await stripe.checkout.sessions
    .listLineItems(session.id, { limit: 100, expand: ["data.price.product"] })
    .autoPagingToArray({ limit: 1000 });
  const shipping = session.collected_information?.shipping_details;
  try {
    return await Order.create({
      userId: session.client_reference_id,
      stripeSessionId: session.id,
      products: lineItems.map((line) => {
        const { productId, color, size } = line.price.product.metadata;
        return {
          productId,
          title: line.description,
          price: line.price.unit_amount / 100,
          quantity: line.quantity,
          color,
          size,
        };
      }),
      amount: session.amount_total / 100,
      address: shipping
        ? { name: shipping.name, ...shipping.address }
        : { name: session.customer_details?.name, ...session.customer_details?.address },
    });
  } catch (err) {
    if (err.code === 11000) return Order.findOne({ stripeSessionId: session.id });
    throw err;
  }
};

module.exports = {
  stripe,
  CheckoutError,
  MAX_QUANTITY,
  createCheckoutSession,
  fulfillCheckout,
};
