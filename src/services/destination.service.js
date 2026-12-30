const Destination = require('../models/Destination');
const ApiError = require('../utils/ApiError');

const MAX_LIMIT = 100;

const getAllDestinations = async ({ search, category, ...paging }) => {
  const page = Math.max(1, Math.floor(Number(paging.page)) || 1);
  const limit = Math.min(MAX_LIMIT, Math.max(1, Math.floor(Number(paging.limit)) || 12));
  const query = {};

  if (search) {
    // Match what was typed, not a search pattern
    const text = String(search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = [
      { name: { $regex: text, $options: 'i' } },
      { country: { $regex: text, $options: 'i' } },
      { description: { $regex: text, $options: 'i' } },
    ];
  }

  if (category && category !== 'All') {
    query.category = category;
  }

  const skip = (page - 1) * limit;
  const total = await Destination.countDocuments(query);
  const destinations = await Destination.find(query)
    .sort({ rating: -1 })
    .skip(skip)
    .limit(limit);

  return {
    destinations,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getDestinationById = async (id) => {
  const destination = await Destination.findById(id);
  if (!destination) throw ApiError.notFound('Destination not found');
  return destination;
};

module.exports = { getAllDestinations, getDestinationById };
