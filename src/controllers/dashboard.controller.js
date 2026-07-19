const dashboardService = require('../services/dashboard.service');
const { success } = require('../utils/ApiResponse');

const getStats = async (req, res, next) => {
  try {
    const stats = await dashboardService.getStats(req.user._id);
    return success(res, stats);
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats };
