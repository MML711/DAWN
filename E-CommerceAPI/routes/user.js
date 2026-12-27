const router = require("express").Router();
const {
  verifyTokenAndAuthorization,
  verifyTokenAndAdmin,
} = require("../middleware/verify");
const { sendError } = require("../middleware/errors");
const User = require("../models/User");
const { hashPassword } = require("../passwords");

// Fields anyone may change on their own account. isAdmin is not one of them.
const EDITABLE_FIELDS = ["firstname", "lastname", "username", "email", "password", "img"];

//UPDATE
router.put("/:id", verifyTokenAndAuthorization, async (req, res) => {
  const changes = {};
  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] !== undefined) changes[field] = req.body[field];
  }
  // Only an admin can grant or remove admin rights, and never on their own
  // account (so nobody promotes themselves or locks themselves out).
  if (
    req.user.isAdmin &&
    req.user.id !== req.params.id &&
    typeof req.body.isAdmin === "boolean"
  ) {
    changes.isAdmin = req.body.isAdmin;
  }

  if (changes.password !== undefined) {
    if (typeof changes.password !== "string" || changes.password.trim() === "") {
      return res.status(400).json({ message: "password cannot be empty." });
    }
    changes.password = await hashPassword(changes.password);
  }

  try {
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      {
        $set: changes,
      },
      { returnDocument: "after", runValidators: true }
    );
    if (!updatedUser) return res.status(404).json({ message: "User not found." });
    res.status(200).json(updatedUser);
  } catch (err) {
    sendError(res, err);
  }
});

//DELETE
router.delete("/:id", verifyTokenAndAuthorization, async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "User not found." });
    res.status(200).json({ message: "User deleted." });
  } catch (err) {
    sendError(res, err);
  }
});

//GET USER
router.get("/find/:id", verifyTokenAndAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    res.status(200).json(user);
  } catch (err) {
    sendError(res, err);
  }
});

//GET ALL USER
router.get("/", verifyTokenAndAdmin, async (req, res) => {
  const query = req.query.new;
  try {
    const users = query
      ? await User.find().sort({ _id: -1 }).limit(5)
      : await User.find();
    res.status(200).json(users);
  } catch (err) {
    sendError(res, err);
  }
});

//GET USER STATS
router.get("/stats", verifyTokenAndAdmin, async (req, res) => {
    const date = new Date();
    const lastYear = new Date(date.setFullYear(date.getFullYear() - 1));

    try {
      const data = await User.aggregate([
        { $match: { createdAt: { $gte: lastYear } } },
        {
          $project: {
            month: { $month: "$createdAt" },
          },
        },
        {
          $group: {
            _id: "$month",
            total: { $sum: 1 },
          },
        },
      ]);
      res.status(200).json(data)
    } catch (err) {
      sendError(res, err);
    }
  });

module.exports = router;
