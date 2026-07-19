const Destination = require('../models/Destination');
const ApiError = require('../utils/ApiError');

const getAllDestinations = async ({ search, category, page = 1, limit = 12 }) => {
  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { country: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  if (category && category !== 'All') {
    query.category = category;
  }

  const skip = (Number(page) - 1) * Number(limit);
  const total = await Destination.countDocuments(query);
  const destinations = await Destination.find(query)
    .sort({ rating: -1 })
    .skip(skip)
    .limit(Number(limit));

  return {
    destinations,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)),
    },
  };
};

const getDestinationById = async (id) => {
  const destination = await Destination.findById(id);
  if (!destination) throw ApiError.notFound('Destination not found');
  return destination;
};

module.exports = { getAllDestinations, getDestinationById };
