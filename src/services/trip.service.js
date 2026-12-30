const Trip = require('../models/Trip');
const ApiError = require('../utils/ApiError');

// The owner comes from the session, never from the request body
const withoutOwner = ({ user, _id, ...data }) => data;

const getAllTrips = async (userId, { status } = {}) => {
  const query = { user: userId };
  if (status) {
    query.status = status;
  }
  return Trip.find(query).sort({ createdAt: -1 });
};

const getSavedTrips = async (userId) => {
  return Trip.find({ user: userId, saved: true }).sort({ createdAt: -1 });
};

const createTrip = async (userId, data) => {
  const trip = await Trip.create({ ...withoutOwner(data), user: userId });
  return trip;
};

const getTripById = async (userId, tripId) => {
  const trip = await Trip.findOne({ _id: tripId, user: userId });
  if (!trip) throw ApiError.notFound('Trip not found');
  return trip;
};

const updateTrip = async (userId, tripId, data) => {
  const trip = await Trip.findOneAndUpdate(
    { _id: tripId, user: userId },
    { $set: withoutOwner(data) },
    { new: true, runValidators: true }
  );
  if (!trip) throw ApiError.notFound('Trip not found');
  return trip;
};

const deleteTrip = async (userId, tripId) => {
  const trip = await Trip.findOneAndDelete({ _id: tripId, user: userId });
  if (!trip) throw ApiError.notFound('Trip not found');
  return { message: 'Trip deleted successfully' };
};

const toggleSave = async (userId, tripId) => {
  const trip = await Trip.findOne({ _id: tripId, user: userId });
  if (!trip) throw ApiError.notFound('Trip not found');

  trip.saved = !trip.saved;
  await trip.save();
  return trip;
};

module.exports = {
  getAllTrips,
  getSavedTrips,
  createTrip,
  getTripById,
  updateTrip,
  deleteTrip,
  toggleSave,
};
