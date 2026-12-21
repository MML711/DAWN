const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

// Limits on guessing passwords. Only failed attempts count
// (skipSuccessfulRequests), so people who type their password right are
// never slowed down. Once a limit is reached, the API answers 429 until the
// window has passed, even to the right password.
//
// The counts are kept in memory: they reset when the API restarts, and each
// API process keeps its own. That's enough for one server; several would
// need a shared store such as Redis.
//
// Behind a hosting provider's proxy, Express must be told to trust it
// (TRUST_PROXY=1), or every visitor shares the proxy's address.

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const limit = (options, message) =>
  rateLimit({
    windowMs: FIFTEEN_MINUTES,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8", // RateLimit and RateLimit-Policy headers
    legacyHeaders: false,
    message: { message },
    ...options,
  });

// The sender's address. IPv6 addresses are grouped by their /56 network, so
// one machine can't dodge the limit by changing the end of its address.
const address = (req) => ipKeyGenerator(req.ip);

const username = (req) =>
  typeof req.body?.username === "string" ? req.body.username.trim().toLowerCase() : "";

// Sign-in: 10 failed attempts per account and address in 15 minutes...
const loginPerAccount = limit(
  { limit: 10, keyGenerator: (req) => `${address(req)}|${username(req)}` },
  "Too many failed sign-ins for this account. Please wait 15 minutes and try again."
);

// ...and 50 per address, whichever account, so one address can't try a
// few passwords on each of many accounts.
const loginPerAddress = limit(
  { limit: 50, keyGenerator: address },
  "Too many failed sign-ins. Please wait 15 minutes and try again."
);

module.exports = { loginLimits: [loginPerAddress, loginPerAccount] };
