const router = require("express").Router();
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const { sendError } = require("../middleware/errors");
const { loginLimits } = require("../middleware/rateLimits");
const {
  hashPassword,
  isBcryptHash,
  checkPassword,
  DUMMY_HASH,
} = require("../passwords");

// The same answer whether the username or the password is wrong, so the
// sign-in form cannot be used to find out which usernames exist.
const SIGN_IN_FAILED = { message: "Wrong username or password." };

const isText = (value) => typeof value === "string" && value.trim() !== "";

//REGISTER
router.post("/register", async (req, res) => {
  if (!isText(req.body.password)) {
    return res.status(400).json({ message: "password is required." });
  }

  try {
    const newUser = new User({
      firstname: req.body.firstname,
      lastname: req.body.lastname,
      username: req.body.username,
      email: req.body.email,
      password: await hashPassword(req.body.password),
    });

    const savedUser = await newUser.save();
    res.status(201).json(savedUser);
  } catch (err) {
    sendError(res, err);
  }
});

//LOGIN
router.post("/login", loginLimits, async (req, res) => {
  // Only plain strings: an object such as { "$ne": null } would otherwise
  // become a database query operator.
  if (!isText(req.body.username) || !isText(req.body.password)) {
    return res
      .status(400)
      .json({ message: "Username and password are required." });
  }

  try {
    const user = await User.findOne({
      username: req.body.username,
    }).select("+password");

    if (!user) {
      await checkPassword(req.body.password, DUMMY_HASH);
      return res.status(401).json(SIGN_IN_FAILED);
    }

    if (!(await checkPassword(req.body.password, user.password))) {
      return res.status(401).json(SIGN_IN_FAILED);
    }

    // An account from before bcrypt: now that we know the password, store
    // it as a bcrypt hash instead of the old reversible encryption.
    if (!isBcryptHash(user.password)) {
      await User.updateOne(
        { _id: user._id },
        { $set: { password: await hashPassword(req.body.password) } }
      );
    }

    const accessToken = jwt.sign(
      {
        id: user._id,
        isAdmin: user.isAdmin,
      },
      process.env.JWT_SEC,
      { expiresIn: "3d" }
    );

    const { password, ...others } = user._doc;
    res.status(200).json({ ...others, accessToken });
  } catch (err) {
    sendError(res, err);
  }
});

module.exports = router;
