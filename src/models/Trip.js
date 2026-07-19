const mongoose = require('mongoose');

const itineraryDaySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    title: { type: String, required: true },
    activities: [{ type: String }],
  },
  { _id: false }
);

const expenseSchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    amount: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const budgetBreakdownSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    value: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const tripSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Trip title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    destination: {
      type: String,
      required: [true, 'Destination is required'],
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
    },
    budget: {
      type: Number,
      required: [true, 'Budget is required'],
      min: [0, 'Budget cannot be negative'],
    },
    notes: {
      type: String,
      maxlength: [2000, 'Notes cannot exceed 2000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['Planning', 'Upcoming', 'Completed'],
      default: 'Planning',
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    coverImage: {
      type: String,
      default: '',
    },
    saved: {
      type: Boolean,
      default: false,
    },
    itinerary: [itineraryDaySchema],
    expenses: [expenseSchema],
    budgetBreakdown: [budgetBreakdownSchema],
  },
  {
    timestamps: true,
  }
);

// Automatically compute status based on dates
tripSchema.pre('save', function (next) {
  const now = new Date();
  if (this.endDate < now) {
    this.status = 'Completed';
  } else if (this.startDate <= now && this.endDate >= now) {
    this.status = 'Upcoming';
  }
  next();
});

module.exports = mongoose.model('Trip', tripSchema);
