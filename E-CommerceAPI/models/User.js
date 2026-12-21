const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    firstname: {type: String, required: true},
    lastname: {type: String, required: true},
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    // Not loaded unless a query asks for it with .select("+password").
    password: { type: String, required: true, select: false },
    isAdmin: {
      type: Boolean,
      default: false,
    },
    img: { type: String },
  },
  { timestamps: true }
);

// Never send a password hash in a response, even from a document that loaded it.
UserSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});

module.exports = mongoose.model("User", UserSchema);
