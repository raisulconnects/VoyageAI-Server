const tripService = require('../services/trip.service');
const { success, created } = require('../utils/ApiResponse');

const getAllTrips = async (req, res, next) => {
  try {
    const { status } = req.query;
    const trips = await tripService.getAllTrips(req.user._id, { status });
    return success(res, trips);
  } catch (err) {
    next(err);
  }
};

const getSavedTrips = async (req, res, next) => {
  try {
    const trips = await tripService.getSavedTrips(req.user._id);
    return success(res, trips);
  } catch (err) {
    next(err);
  }
};

const createTrip = async (req, res, next) => {
  try {
    const trip = await tripService.createTrip(req.user._id, req.body);
    return created(res, trip, 'Trip created successfully');
  } catch (err) {
    next(err);
  }
};

const getTripById = async (req, res, next) => {
  try {
    const trip = await tripService.getTripById(req.user._id, req.params.id);
    return success(res, trip);
  } catch (err) {
    next(err);
  }
};

const updateTrip = async (req, res, next) => {
  try {
    const trip = await tripService.updateTrip(req.user._id, req.params.id, req.body);
    return success(res, trip, 'Trip updated successfully');
  } catch (err) {
    next(err);
  }
};

const deleteTrip = async (req, res, next) => {
  try {
    const result = await tripService.deleteTrip(req.user._id, req.params.id);
    return success(res, result);
  } catch (err) {
    next(err);
  }
};

const toggleSave = async (req, res, next) => {
  try {
    const trip = await tripService.toggleSave(req.user._id, req.params.id);
    return success(res, trip, trip.saved ? 'Trip saved' : 'Trip unsaved');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllTrips, getSavedTrips, createTrip, getTripById, updateTrip, deleteTrip, toggleSave };
