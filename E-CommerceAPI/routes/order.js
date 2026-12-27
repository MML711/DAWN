const router = require("express").Router();
const {
  verifyTokenAndAuthorization,
  verifyTokenAndAdmin,
} = require("../middleware/verify");
const { sendError } = require("../middleware/errors");
const Order = require("../models/Order");
const User = require("../models/User");
const { monthly, monthCount, MONTHS_MESSAGE } = require("../monthly");

//CREATE
// Orders from the store are saved by checkout, once Stripe confirms the
// payment (payments.js). This is for an admin entering one by hand, for the
// customer named in the body; it starts as pending like any other.
router.post("/", verifyTokenAndAdmin, async (req, res) => {
  const newOrder = new Order({
    userId: req.body.userId,
    products: req.body.products,
    amount: req.body.amount,
    address: req.body.address,
  });

  try {
    const savedOrder = await newOrder.save();
    res.status(201).json(savedOrder);
  } catch (err) {
    sendError(res, err);
  }
});

//UPDATE
router.put("/:id", verifyTokenAndAdmin, async (req, res) => {
  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      {
        $set: req.body,
      },
      { returnDocument: "after", runValidators: true }
    );
    if (!updatedOrder) return res.status(404).json({ message: "Order not found." });
    res.status(200).json(updatedOrder);
  } catch (err) {
    sendError(res, err);
  }
});

//DELETE
router.delete("/:id", verifyTokenAndAdmin, async (req, res) => {
  try {
    const deleted = await Order.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Order not found." });
    res.status(200).json({ message: "Order deleted." });
  } catch (err) {
    sendError(res, err);
  }
});

//GET USER ORDERS
router.get("/find/:userId", verifyTokenAndAuthorization, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.params.userId });
    res.status(200).json(orders);
  } catch (err) {
    sendError(res, err);
  }
});

//GET ALL
// Newest first. ?new=true: only the latest 5, each with its customer's
// username and name (null if the account is gone), for the dashboard.
router.get("/", verifyTokenAndAdmin, async (req, res) => {
  try {
    if (!req.query.new) {
      return res.status(200).json(await Order.find().sort({ createdAt: -1 }));
    }
    const orders = await Order.find().sort({ createdAt: -1 }).limit(5).lean();
    const userIds = orders.map((order) => order.userId).filter((id) => /^[a-f\d]{24}$/i.test(id));
    const users = await User.find({ _id: { $in: userIds } }).select("username firstname lastname").lean();
    const byId = new Map(users.map((user) => [String(user._id), user]));
    res.status(200).json(orders.map((order) => ({ ...order, customer: byId.get(order.userId) || null })));
  } catch (err) {
    sendError(res, err);
  }
});

// GET MONTHLY INCOME
// [{ year, month, total, orders }] for this month and the ones before it
// (?months=, default 2), oldest first. Declined orders don't count. With
// ?pid=, only the orders with that product, and only its lines' total.
router.get("/income", verifyTokenAndAdmin, async (req, res) => {
  const count = monthCount(req.query.months, 2);
  if (!count) return res.status(400).json({ message: MONTHS_MESSAGE });
  const productId = req.query.pid === undefined ? null : String(req.query.pid);
  const lineTotal = { $multiply: ["$$line.price", "$$line.quantity"] };

  try {
    const income = await monthly(Order, {
      count,
      match: {
        status: { $ne: "declined" },
        ...(productId && { products: { $elemMatch: { productId } } }),
      },
      addFields: productId && {
        amount: {
          $sum: {
            $map: {
              input: { $filter: { input: "$products", as: "line", cond: { $eq: ["$$line.productId", productId] } } },
              as: "line",
              in: lineTotal,
            },
          },
        },
      },
      sums: { total: { $sum: "$amount" }, orders: { $sum: 1 } },
    });
    // Amounts are dollars with cents: round away float sums like 59.970000001.
    res.status(200).json(income.map((m) => ({ ...m, total: Math.round(m.total * 100) / 100 })));
  } catch (err) {
    sendError(res, err);
  }
});

module.exports = router;
