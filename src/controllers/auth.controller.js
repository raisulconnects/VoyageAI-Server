const authService = require('../services/auth.service');
const { success, created } = require('../utils/ApiResponse');

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const data = await authService.register({ name, email, password });
    return created(res, data, 'Registration successful');
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const data = await authService.login({ email, password });
    return success(res, data, 'Login successful');
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await authService.getMe(req.user._id);
    return success(res, user);
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, email, bio, avatarUrl } = req.body;
    const user = await authService.updateProfile(req.user._id, { name, email, bio, avatarUrl });
    return success(res, user, 'Profile updated successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe, updateProfile };
