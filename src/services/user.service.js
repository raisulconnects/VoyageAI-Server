const User = require('../models/User');
const ApiError = require('../utils/ApiError');

const getProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');
  return user;
};

const updateProfile = async (userId, { name, email, bio }) => {
  // If email is changing, check it's not taken
  if (email) {
    const existing = await User.findOne({ email, _id: { $ne: userId } });
    if (existing) throw ApiError.badRequest('Email already in use');
  }

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { name, email, bio } },
    { new: true, runValidators: true }
  );
  if (!user) throw ApiError.notFound('User not found');
  return user;
};

module.exports = { getProfile, updateProfile };
