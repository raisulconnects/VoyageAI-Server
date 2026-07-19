const destinationService = require('../services/destination.service');
const { success } = require('../utils/ApiResponse');

const getAllDestinations = async (req, res, next) => {
  try {
    const { search, category, page, limit } = req.query;
    const result = await destinationService.getAllDestinations({ search, category, page, limit });
    return success(res, result);
  } catch (err) {
    next(err);
  }
};

const getDestinationById = async (req, res, next) => {
  try {
    const destination = await destinationService.getDestinationById(req.params.id);
    return success(res, destination);
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllDestinations, getDestinationById };
