const router = require("express").Router();
const User = require("../models/User");
const CryptoJS = require("crypto-js");
const jwt = require("jsonwebtoken");
const { sendError } = require("../middleware/errors");

const isText = (value) => typeof value === "string" && value.trim() !== "";

//REGISTER
router.post("/register", async (req, res) => {
  if (!isText(req.body.password)) {
    return res.status(400).json({ message: "password is required." });
  }

  const newUser = new User({
    firstname: req.body.firstname,
    lastname: req.body.lastname,
    username: req.body.username,
    email: req.body.email,
    password: CryptoJS.AES.encrypt(
      req.body.password,
      process.env.PASS_SEC
    ).toString(),
  });

  try {
    const savedUser = await newUser.save();
    res.status(201).json(savedUser);
  } catch (err) {
    sendError(res, err);
  }
});

//LOGIN
router.post("/login", async (req, res) => {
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

    if (!user) return res.status(401).json({ message: "Wrong User Name" });

    const hashedPassword = CryptoJS.AES.decrypt(
      user.password,
      process.env.PASS_SEC
    );

    const originalPassword = hashedPassword.toString(CryptoJS.enc.Utf8);

    const inputPassword = req.body.password;

    if (originalPassword !== inputPassword) {
      return res.status(401).json({ message: "Wrong Password" });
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
