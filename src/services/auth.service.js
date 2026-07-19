const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  bio: user.bio,
  avatarUrl: user.avatarUrl,
  plan: user.plan,
  createdAt: user.createdAt,
});

const register = async ({ name, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    throw ApiError.badRequest('Email already registered');
  }

  const user = await User.create({ name, email, password });
  const token = signToken(user._id);

  return { token, user: formatUser(user) };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const token = signToken(user._id);
  return { token, user: formatUser(user) };
};

const getMe = async (userId) => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');
  return formatUser(user);
};

const updateProfile = async (userId, data) => {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');

  if (data.name) user.name = data.name;
  if (data.email) {
    const existing = await User.findOne({ email: data.email });
    if (existing && existing._id.toString() !== userId.toString()) {
      throw ApiError.badRequest('Email already in use');
    }
    user.email = data.email;
  }
  if (data.bio !== undefined) user.bio = data.bio;
  if (data.avatarUrl !== undefined) user.avatarUrl = data.avatarUrl;

  await user.save();
  return formatUser(user);
};

module.exports = { register, login, getMe, updateProfile };
