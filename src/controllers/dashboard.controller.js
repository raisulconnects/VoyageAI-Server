const dashboardService = require('../services/dashboard.service');
const { success } = require('../utils/ApiResponse');

const getGlobalStats = async (req, res, next) => {
  try {
    const stats = await dashboardService.getGlobalStats();
    return success(res, stats);
  } catch (err) {
    next(err);
  }
};

const getStats = async (req, res, next) => {
  try {
    const stats = await dashboardService.getStats(req.user._id);
    return success(res, stats);
  } catch (err) {
    next(err);
  }
};

module.exports = { getGlobalStats, getStats };
