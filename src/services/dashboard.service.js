const Trip = require('../models/Trip');

const getStats = async (userId) => {
  const allTrips = await Trip.find({ user: userId });

  const totalTrips = allTrips.length;

  // Unique countries from destination field
  const countriesSet = new Set(
    allTrips.map((t) => t.destination.split(',').pop().trim()).filter(Boolean)
  );
  const countriesVisited = countriesSet.size;

  // Sum all budgets as a proxy for total spent
  const totalSpent = allTrips.reduce((acc, t) => acc + (t.budget || 0), 0);

  // Days until next upcoming trip
  const now = new Date();
  const upcomingTrips = allTrips
    .filter((t) => t.startDate > now)
    .sort((a, b) => a.startDate - b.startDate);

  let upcomingDays = null;
  if (upcomingTrips.length > 0) {
    const diff = upcomingTrips[0].startDate - now;
    upcomingDays = Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  return {
    totalTrips,
    countriesVisited,
    totalSpent,
    upcomingDays,
  };
};

module.exports = { getStats };
