const authService = require('../services/auth.service');
const { success, created } = require('../utils/ApiResponse');

const isProd = process.env.NODE_ENV === 'production';

const cookieOptions = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? 'none' : 'lax',
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const data = await authService.register({ name, email, password });
    res.cookie('token', data.token, cookieOptions);
    return created(res, { user: data.user }, 'Registration successful');
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const data = await authService.login({ email, password });
    res.cookie('token', data.token, cookieOptions);
    return success(res, { user: data.user }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    // Same options as when it was set, or browsers ignore the request when the API is on another site
    const { maxAge, ...options } = cookieOptions;
    res.clearCookie('token', options);
    return success(res, null, 'Logged out successfully');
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

module.exports = { register, login, logout, getMe, updateProfile };
