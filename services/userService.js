const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = {
  async register(email, password, role) {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error("User already exists");
    }

    const passwordHash = bcrypt.hashSync(password, 10);

    const user = new User({
      email,
      passwordHash,
      role
    });

    await user.save();

    return {
      id: user._id,
      email: user.email,
      role: user.role
    };
  },

  async login(email, password) {
    const user = await User.findOne({ email });
    if (!user) throw new Error("User not found");

    if (!bcrypt.compareSync(password, user.passwordHash)) {
      throw new Error("Invalid password");
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "12h" }
    );

    return { token, role: user.role };
  }
};