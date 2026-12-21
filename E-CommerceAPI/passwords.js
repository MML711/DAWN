const bcrypt = require("bcryptjs");
const CryptoJS = require("crypto-js");

// Passwords are stored as bcrypt hashes: one-way, salted, and slow to guess.
const ROUNDS = 10;

const hashPassword = (plain) => bcrypt.hash(plain, ROUNDS);

const isBcryptHash = (stored) => /^\$2[aby]\$/.test(stored || "");

// A real hash of a random string. Sign-in checks against it when the username
// does not exist, so a failed sign-in takes the same time either way and the
// response time does not reveal which usernames are registered.
const DUMMY_HASH = bcrypt.hashSync(require("crypto").randomBytes(16).toString("hex"), ROUNDS);

// Checks a sign-in attempt against the stored password.
// Accounts created before the move to bcrypt still hold an AES-encrypted
// password (reversible with PASS_SEC). Those are checked the old way, and
// the login route re-saves them as bcrypt once the password is known.
const checkPassword = async (plain, stored) => {
  if (isBcryptHash(stored)) return bcrypt.compare(plain, stored);
  if (!process.env.PASS_SEC || !stored) return false;
  try {
    const decrypted = CryptoJS.AES.decrypt(stored, process.env.PASS_SEC).toString(
      CryptoJS.enc.Utf8
    );
    return decrypted !== "" && decrypted === plain;
  } catch {
    return false; // not valid AES data for this key
  }
};

module.exports = { hashPassword, isBcryptHash, checkPassword, DUMMY_HASH };
