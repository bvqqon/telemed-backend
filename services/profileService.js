const User = require("../models/User");
const Profile = require("../models/Profile");

module.exports = {
  async getProfile(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    let profile = await Profile.findOne({ userId });
    if (!profile) {
      profile = new Profile({
        userId,
        fullName: "",
        age: null,
        gender: "",
        contact: "",
        additionalInfo: ""
      });
      await profile.save();
    }

    return {
      id: user._id,
      email: user.email,
      role: user.role,
      fullName: profile.fullName,
      age: profile.age,
      gender: profile.gender,
      contact: profile.contact,
      additionalInfo: profile.additionalInfo,
      createdAt: user.createdAt,
      updatedAt: profile.updatedAt
    };
  },

  async updateProfile(userId, updateData) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }

    let profile = await Profile.findOne({ userId });
    if (!profile) {
      profile = new Profile({ userId });
    }

    const allowedFields = ['fullName', 'age', 'gender', 'contact', 'additionalInfo'];
    allowedFields.forEach(field => {
      if (updateData[field] !== undefined) {
        profile[field] = updateData[field];
      }
    });

    await profile.save();
    return this.getProfile(userId);
  }
};