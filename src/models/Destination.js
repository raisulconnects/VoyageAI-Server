const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Destination name is required'],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    longDescription: {
      type: String,
      default: '',
    },
    image: {
      type: String,
      default: '',
    },
    rating: {
      type: Number,
      default: 4.5,
      min: 1,
      max: 5,
    },
    reviews: {
      type: Number,
      default: 0,
    },
    category: {
      type: String,
      enum: ['Cultural', 'Nature', 'Romantic', 'Urban', 'Tropical', 'Historical', 'Adventure'],
      required: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
    },
    bestTimeToVisit: {
      type: String,
      default: '',
    },
    estimatedDailyBudget: {
      type: String,
      default: '',
    },
    highlights: [{ type: String }],
  },
  {
    timestamps: true,
  }
);

// Text index for search
destinationSchema.index({ name: 'text', description: 'text', country: 'text' });

module.exports = mongoose.model('Destination', destinationSchema);
