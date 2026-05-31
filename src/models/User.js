const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: String,

    email: {
      type: String,
      unique: true
    },

    password: String,

    role: {
      type: String,
      enum: ["ADMIN", "MANAGER", "MEMBER"],
      default: "MEMBER"
    },

    refreshToken: String
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("User", UserSchema);