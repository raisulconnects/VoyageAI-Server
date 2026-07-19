const userService = require('../services/user.service');
const { success } = require('../utils/ApiResponse');

const getProfile = async (req, res, next) => {
  try {
    const user = await userService.getProfile(req.user._id);
    return success(res, user);
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { name, email, bio } = req.body;
    const user = await userService.updateProfile(req.user._id, { name, email, bio });
    return success(res, user, 'Profile updated successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { getProfile, updateProfile };
