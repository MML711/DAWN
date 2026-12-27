// Fills the database with demo data for the store and the admin dashboard:
// products with photos, customer accounts, and orders over the last four
// months. Used for screenshots and the live demo.
//
// Usage, from the E-CommerceAPI folder:
//   npm run db:seed               add the demo data (or reset it)
//   npm run db:seed -- --remove   remove it
//
// Safe to run more than once: it first removes the previous demo data (the
// demo accounts with their orders and carts, and the demo products, found by
// their titles), then adds it again. Nothing else in the database is touched:
// if an account or product that isn't demo data uses a demo name, it stops
// without changing anything.
// It only runs on a database whose name ends in -dev or -demo, such as
// dawn-dev, so it can't be pointed at a real shop by mistake.
//
// Every demo account uses the password below. The emails use example.com,
// a domain reserved for examples, so they can never belong to a real person.
// The product photos are from Pexels, free to use (pexels.com/license); each
// product notes its photo's number (pexels.com/photo/<number>).

const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const { hashPassword } = require("../passwords");

const DEMO_PASSWORD = "dawn-demo";
const DAY = 24 * 60 * 60 * 1000;
const ORDER_COUNT = 48;

// The first two are the accounts to sign in with. joined: days ago.
const ACCOUNTS = [
  { username: "demo-admin", first: "Alex", last: "Morgan", admin: true, joined: 200, address: ["18 Harbor View Road", "Seattle", "WA", "98101", "US"] },
  { username: "demo-customer", first: "Sam", last: "Rivera", joined: 190, address: ["742 Cedar Avenue", "Denver", "CO", "80202", "US"] },
  { username: "elena.petrova", first: "Elena", last: "Petrova", joined: 176, address: ["214 Riverside Drive", "Austin", "TX", "78701", "US"] },
  { username: "marcus.reid", first: "Marcus", last: "Reid", joined: 168, address: ["9 Kingfisher Lane", "Manchester", "", "M1 2AB", "GB"] },
  { username: "hana.sato", first: "Hana", last: "Sato", joined: 150, address: ["55 Queen Street West", "Toronto", "ON", "M5H 2M9", "CA"] },
  { username: "tomas.silva", first: "Tomás", last: "Silva", joined: 141, address: ["Calle del Olmo 12", "Madrid", "", "28012", "ES"] },
  { username: "grace.owusu", first: "Grace", last: "Owusu", joined: 128, address: ["301 Maple Street", "Chicago", "IL", "60601", "US"] },
  { username: "felix.bauer", first: "Felix", last: "Bauer", joined: 112, address: ["Lindenstraße 40", "Berlin", "", "10969", "DE"] },
  { username: "leila.haddad", first: "Leila", last: "Haddad", joined: 97, address: ["27 Rue des Lilas", "Lyon", "", "69003", "FR"] },
  { username: "ryan.oconnor", first: "Ryan", last: "O'Connor", joined: 83, address: ["6 Seaview Terrace", "Dublin", "", "D04 X2Y1", "IE"] },
  { username: "isabel.moreno", first: "Isabel", last: "Moreno", joined: 66, address: ["1200 Ocean Boulevard", "San Diego", "CA", "92101", "US"] },
  { username: "kwame.asante", first: "Kwame", last: "Asante", joined: 52, address: ["88 Elm Grove", "Leeds", "", "LS1 4AP", "GB"] },
  { username: "nora.lindqvist", first: "Nora", last: "Lindqvist", joined: 37, address: ["Björkvägen 5", "Stockholm", "", "114 35", "SE"] },
  { username: "ethan.brooks", first: "Ethan", last: "Brooks", joined: 21, address: ["410 Pine Street", "Portland", "OR", "97204", "US"] },
  { username: "mei.lin", first: "Mei", last: "Lin", joined: 9, address: ["23 Wattle Street", "Melbourne", "VIC", "3000", "AU"] },
  { username: "jonah.weiss", first: "Jonah", last: "Weiss", joined: 3, address: ["17 Brookside Avenue", "Boston", "MA", "02108", "US"] },
].map((a) => ({ ...a, email: `${a.username.replace(/\./g, "-")}@example.com` }));

const CLOTHES = ["XS", "S", "M", "L", "XL"];
// photo: the Pexels photo number. Categories match the store's category tiles.
const PRODUCTS = [
  { title: "Classic V-Neck Tee", category: "top", price: 24, photo: 7432216, colors: ["white", "black"], sizes: CLOTHES,
    desc: "A soft cotton V-neck with a clean, close fit. The one you'll reach for every day." },
  { title: "Washed Denim Jacket", category: "jacket", price: 89, photo: 13662420, colors: ["blue"], sizes: ["S", "M", "L", "XL"],
    desc: "Mid-blue denim, washed for a lived-in feel, with chest pockets and metal buttons." },
  { title: "White Leather Sneakers", category: "shoes", price: 95, photo: 6705219, colors: ["white"], sizes: ["39", "40", "41", "42", "43", "44", "45"],
    desc: "Smooth white leather on a cushioned sole. Goes with jeans, chinos and everything in between." },
  { title: "Rinsed Straight Jeans", category: "bottom", price: 69, photo: 4546763, colors: ["blue"], sizes: CLOTHES,
    desc: "Straight-leg jeans in a deep rinse, cut from sturdy cotton denim that softens with wear." },
  { title: "Natural Canvas Tote", category: "accessories", price: 19, photo: 9869067, colors: ["white"], sizes: [],
    desc: "A plain, roomy cotton canvas tote for groceries, books and beach days." },
  { title: "Sage Button-Down Shirt", category: "top", price: 54, photo: 9594952, colors: ["green", "white"], sizes: ["S", "M", "L", "XL"],
    desc: "A relaxed cotton shirt in a muted sage green, with a button-down collar and a chest pocket." },
  { title: "Ombre Pleated Midi Skirt", category: "bottom", price: 72, photo: 4663319, colors: ["red"], sizes: ["XS", "S", "M", "L"],
    desc: "Fine pleats that fade from terracotta to cream and move with every step." },
  { title: "Stiletto Ankle Boots", category: "shoes", price: 139, photo: 26712437, colors: ["brown"], sizes: ["36", "37", "38", "39", "40", "41"],
    desc: "Polished dark brown leather with a slim heel and a side zip." },
  { title: "Black Crew Tee", category: "top", price: 22, photo: 8532638, colors: ["black"], sizes: CLOTHES,
    desc: "A heavyweight black crew-neck tee that keeps its shape wash after wash." },
  { title: "Camel Trench Coat", category: "jacket", price: 149, photo: 5424909, colors: ["tan"], sizes: ["S", "M", "L", "XL"],
    desc: "A classic trench in camel cotton twill, with a storm flap and a waist belt." },
  { title: "Chunky Knit Sweater", category: "top", price: 79, photo: 11541395, colors: ["white", "red", "green"], sizes: ["S", "M", "L", "XL"],
    desc: "A thick, warm knit with a relaxed fit, made for cold mornings." },
  { title: "Drawstring Trousers", category: "bottom", price: 59, photo: 17135748, colors: ["beige"], sizes: ["XS", "S", "M", "L"],
    desc: "Light, relaxed trousers with a drawstring waist and a cropped straight leg." },
  { title: "Everyday Black Tote", category: "accessories", price: 24, photo: 1214212, colors: ["black"], sizes: [],
    desc: "A sturdy black canvas tote with long handles that sit comfortably on the shoulder." },
  { title: "Platform Derby Shoes", category: "shoes", price: 110, photo: 2237456, colors: ["white"], sizes: ["37", "38", "39", "40", "41", "42"],
    desc: "Lace-up derbies in soft leather on a chunky black platform sole." },
  { title: "Grey Wool Overshirt", category: "top", price: 85, photo: 13094233, colors: ["gray", "black"], sizes: ["S", "M", "L", "XL"],
    desc: "A brushed wool-blend overshirt, warm enough to wear as a light jacket." },
  { title: "Stonewash Relaxed Jeans", category: "bottom", price: 65, photo: 4109797, colors: ["blue"], sizes: ["S", "M", "L", "XL"],
    desc: "Light stonewashed denim in a relaxed fit, roomy through the thigh." },
  { title: "Teddy Fleece Coat", category: "jacket", price: 119, photo: 16008693, colors: ["orange"], sizes: ["XS", "S", "M", "L"], inStock: false,
    desc: "A cosy teddy fleece coat in burnt orange, with deep pockets and a wide collar." },
  { title: "Canvas & Leather Carryall", category: "accessories", price: 89, photo: 35685415, colors: ["tan"], sizes: [],
    desc: "Waxed canvas with leather handles and a shoulder strap, big enough for a weekend away." },
  { title: "Striped Boxy Top", category: "top", price: 34, photo: 5204832, colors: ["white"], sizes: ["XS", "S", "M", "L"],
    desc: "A cropped, boxy top in a fine cream stripe, light enough for warm days." },
  { title: "Buckle Heeled Boots", category: "shoes", price: 129, photo: 26851196, colors: ["brown"], sizes: ["36", "37", "38", "39", "40", "41"], inStock: false,
    desc: "Chestnut leather boots with a block heel and a buckled strap at the ankle." },
  { title: "Cargo Skinny Pants", category: "bottom", price: 62, photo: 39457708, colors: ["beige"], sizes: ["XS", "S", "M", "L"],
    desc: "Slim stretch cotton pants with flap pockets on the thighs." },
];

const photoUrl = (n) =>
  `https://images.pexels.com/photos/${n}/pexels-photo-${n}.jpeg?auto=compress&cs=tinysrgb&w=1000`;

// A small seeded random number generator, so every run makes the same orders
// (only the dates move with today's date).
const random = (() => {
  let state = 711;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})();
const pick = (list) => list[Math.floor(random() * list.length)];
const toCents = (amount) => Math.round(amount * 100);

// Stops before changing anything if a demo username, email or product title is
// already used by something that isn't demo data: an account that isn't the
// demo one, or a product that doesn't have the demo photo.
async function checkForClashes() {
  const accounts = await User.find({
    $or: [
      { username: { $in: ACCOUNTS.map((a) => a.username) } },
      { email: { $in: ACCOUNTS.map((a) => a.email) } },
    ],
  }).select("username email");
  const products = await Product.find({ title: { $in: PRODUCTS.map((p) => p.title) } }).select("title img");
  const isDemoPhoto = (product) => {
    const { photo } = PRODUCTS.find((p) => p.title === product.title);
    return product.img.startsWith(`https://images.pexels.com/photos/${photo}/`);
  };
  const clashes = [
    ...accounts
      .filter((user) => !ACCOUNTS.some((a) => a.username === user.username && a.email === user.email))
      .map((user) => `the account ${user.username}`),
    ...products.filter((product) => !isDemoPhoto(product)).map((product) => `the product "${product.title}"`),
  ];
  if (clashes.length > 0) {
    throw new Error(
      `Not demo data, but using a demo name: ${clashes.join(", ")}. ` +
        "Rename or remove it first. Nothing was changed."
    );
  }
}

async function removeDemoData(session) {
  const users = await User.find({ email: { $in: ACCOUNTS.map((a) => a.email) } })
    .select("_id")
    .session(session);
  const userIds = users.map((u) => String(u._id));
  const orders = await Order.deleteMany({ userId: { $in: userIds } }, { session });
  await Cart.deleteMany({ userId: { $in: userIds } }, { session });
  const products = await Product.deleteMany({ title: { $in: PRODUCTS.map((p) => p.title) } }, { session });
  await User.deleteMany({ _id: { $in: users.map((u) => u._id) } }, { session });
  return { users: users.length, products: products.deletedCount, orders: orders.deletedCount };
}

async function addDemoData(session, passwordHash) {
  const now = Date.now();

  const products = await Product.insertMany(
    PRODUCTS.map((p, i) => {
      const at = new Date(now - (210 - i * 9) * DAY);
      return {
        title: p.title,
        desc: p.desc,
        img: photoUrl(p.photo),
        categories: [p.category],
        size: p.sizes,
        color: p.colors,
        price: p.price,
        inStock: p.inStock !== false,
        createdAt: at,
        updatedAt: at,
      };
    }),
    { session, timestamps: false }
  );

  // Oldest first: lists of the newest members sort by id, which follows the
  // order of insertion.
  const accounts = [...ACCOUNTS].sort((a, b) => b.joined - a.joined);
  const users = await User.insertMany(
    accounts.map((a) => {
      const at = new Date(now - a.joined * DAY);
      return {
        firstname: a.first,
        lastname: a.last,
        username: a.username,
        email: a.email,
        password: passwordHash,
        isAdmin: Boolean(a.admin),
        createdAt: at,
        updatedAt: at,
      };
    }),
    { session, timestamps: false }
  );
  const accountOf = new Map(accounts.map((a, i) => [String(users[i]._id), a]));
  const customers = users.filter((u) => !u.isAdmin);

  // More orders in recent weeks than months ago. Older orders are mostly
  // approved (a few declined); the last ten days' are mostly still pending.
  const orders = [];
  for (let i = 0; i < ORDER_COUNT; i++) {
    const daysAgo = Math.floor(Math.pow(random(), 1.4) * 120);
    const at = new Date(now - daysAgo * DAY - Math.floor(random() * 0.6 * DAY));
    const customer = pick(customers.filter((u) => u.createdAt < at));
    if (!customer) continue;
    const { first, last, address } = accountOf.get(String(customer._id));
    const [line1, city, state, postal_code, country] = address;

    const chosen = new Set();
    const lineCount = 1 + Math.floor(random() * 2.4);
    while (chosen.size < lineCount) chosen.add(pick(products));
    const lines = [...chosen].map((p) => ({
      productId: String(p._id),
      title: p.title,
      price: p.price,
      quantity: random() < 0.8 ? 1 : 2,
      color: p.color.length ? pick(p.color) : "",
      size: p.size.length ? pick(p.size) : "",
    }));
    const recent = daysAgo <= 10;
    orders.push({
      userId: String(customer._id),
      products: lines,
      amount: lines.reduce((sum, l) => sum + toCents(l.price) * l.quantity, 0) / 100,
      address: { name: `${first} ${last}`, line1, city, ...(state && { state }), postal_code, country },
      status: recent ? (random() < 0.7 ? "pending" : "approved") : random() < 0.9 ? "approved" : "declined",
      createdAt: at,
      updatedAt: at,
    });
  }
  orders.sort((a, b) => a.createdAt - b.createdAt);
  await Order.insertMany(orders, { session, timestamps: false });

  return { users: users.length, products: products.length, orders: orders.length };
}

// All or nothing where the server allows it: Atlas does; a single local
// mongod (not a replica set) has no transactions, so there it runs without one.
async function inTransaction(work) {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(() => work(session));
  } catch (err) {
    if (err.code !== 20 && !/Transaction numbers are only allowed/.test(err.message)) throw err;
    console.warn("This MongoDB server has no transactions (not a replica set): running without one.");
    await work(undefined);
  } finally {
    await session.endSession();
  }
}

async function main() {
  const url = process.env.MONGO_URL;
  if (!url) {
    console.error("MONGO_URL is missing in E-CommerceAPI/.env. Copy .env.example to .env and fill it in.");
    process.exit(1);
  }
  let database = "";
  try {
    database = decodeURIComponent(new URL(url).pathname.slice(1));
  } catch {
    // Reported below.
  }
  if (!/-(dev|demo)$/.test(database)) {
    console.error(
      `Not seeding ${database ? `"${database}"` : "a database with no name"}: demo data only goes ` +
        "into a database whose name ends in -dev or -demo, such as dawn-dev. The name comes " +
        "after the host in MONGO_URL: ...mongodb.net/dawn-dev?retryWrites=true"
    );
    process.exit(1);
  }
  const removeOnly = process.argv.includes("--remove");

  try {
    await mongoose.connect(url);
    // Indexes first: MongoDB can't build them inside a transaction.
    await Promise.all([User.init(), Product.init(), Order.init(), Cart.init()]);
    await checkForClashes();
    const passwordHash = removeOnly ? null : await hashPassword(DEMO_PASSWORD);

    let removed, added;
    await inTransaction(async (session) => {
      removed = await removeDemoData(session);
      if (!removeOnly) added = await addDemoData(session, passwordHash);
    });

    if (removeOnly) {
      console.log(
        `Removed the demo data from ${database}: ${removed.products} products, ` +
          `${removed.users} accounts and ${removed.orders} orders.`
      );
      return;
    }
    console.log(
      `Added ${added.products} products, ${added.users} accounts and ${added.orders} orders to ${database}.`
    );
    console.log(`\nSign in with (password: ${DEMO_PASSWORD}):`);
    console.log("  admin panel  demo-admin");
    console.log("  store        demo-customer");
  } catch (err) {
    console.error(`Seeding failed: ${err.message}`);
    if (err.name === "MongooseServerSelectionError" || /ENOTFOUND|ECONNREFUSED/.test(err.message)) {
      console.error("Couldn't reach the database. Check MONGO_URL, and on Atlas, that your address is allowed.");
    } else if (/auth/i.test(err.message)) {
      console.error("Check the user name and password in MONGO_URL.");
    }
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

main();
