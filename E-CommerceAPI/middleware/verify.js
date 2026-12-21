const jwt = require("jsonwebtoken");

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.token;
  if (authHeader) {
    const token = authHeader.split(" ")[1];
    jwt.verify(token, process.env.JWT_SEC, (err, user) => {
      if (err) {
        return res
          .status(401)
          .json({ message: "Your session has expired. Please sign in again." });
      }
      req.user = user;
      next();
    });
  } else {
    return res.status(401).json({ message: "Please sign in first." });
  }
};

const verifyTokenAndAuthorization = (req, res, next) => {
  verifyToken(req, res, () => {
    // The account the URL is about: /:id on users, /find/:userId on orders and carts.
    const accountId = req.params.userId ?? req.params.id;
    if (req.user.id === accountId || req.user.isAdmin) {
      next();
    } else {
      res.status(403).json({ message: "You do not have permission to do that." });
    }
  });
};

const verifyTokenAndAdmin = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user.isAdmin) {
      next();
    } else {
      res.status(403).json({ message: "You do not have permission to do that." });
    }
  });
};

module.exports = {
  verifyToken,
  verifyTokenAndAuthorization,
  verifyTokenAndAdmin,
};
