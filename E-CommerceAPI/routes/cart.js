const router = require("express").Router();
const {
  verifyToken,
  verifyTokenAndAuthorization,
  verifyTokenAndAdmin,
} = require("../middleware/verify");
const { sendError } = require("../middleware/errors");
const Cart = require("../models/Cart");

// Loads the cart in the URL and checks it belongs to the signed-in user
// (or that they are an admin). Sends the error response and returns null if not.
const findOwnCart = async (req, res) => {
  const cart = await Cart.findById(req.params.id);
  if (!cart) {
    res.status(404).json({ message: "Cart not found." });
    return null;
  }
  if (cart.userId !== req.user.id && !req.user.isAdmin) {
    res.status(403).json({ message: "You do not have permission to do that." });
    return null;
  }
  return cart;
};

//CREATE
router.post("/", verifyToken, async (req, res) => {
  // The cart belongs to whoever is signed in, whatever the body says.
  const newCart = new Cart({ userId: req.user.id, products: req.body.products });

  try {
    const savedCart = await newCart.save();
    res.status(201).json(savedCart);
  } catch (err) {
    sendError(res, err);
  }
});

//UPDATE
router.put("/:id", verifyToken, async (req, res) => {
  try {
    const cart = await findOwnCart(req, res);
    if (!cart) return;
    cart.products = req.body.products;
    res.status(200).json(await cart.save());
  } catch (err) {
    sendError(res, err);
  }
});

//DELETE
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const cart = await findOwnCart(req, res);
    if (!cart) return;
    await cart.deleteOne();
    res.status(200).json({ message: "Cart deleted." });
  } catch (err) {
    sendError(res, err);
  }
});

//GET USER CART
router.get("/find/:userId", verifyTokenAndAuthorization, async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.params.userId });
    res.status(200).json(cart);
  } catch (err) {
    sendError(res, err);
  }
});

//GET ALL
router.get("/", verifyTokenAndAdmin, async (req, res) => {
  try {
    const carts = await Cart.find();
    res.status(200).json(carts);
  } catch (err) {
    sendError(res, err);
  }
});

module.exports = router;
