const mongoose = require('mongoose');

const screeningSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: true,
    },
    cinema: {
      type: String,
      required: [true, 'Cinema name is required'],
      trim: true,
      maxlength: [100, 'Cinema name must not exceed 100 characters'],
    },
    auditorium: {
      type: String,
      required: [true, 'Auditorium is required'],
      trim: true,
      maxlength: [50, 'Auditorium must not exceed 50 characters'],
    },
    startsAt: {
      type: Date,
      required: [true, 'Screening date and time are required'],
    },
    ticketPrice: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: [0, 'Ticket price cannot be negative'],
    },
    currency: {
      type: String,
      required: [true, 'Currency code is required'],
      uppercase: true,
      match: [/^[A-Z]{3}$/, 'Currency must be a three-letter code'],
    },
    capacity: {
      type: Number,
      required: [true, 'Seat capacity is required'],
      min: [1, 'Capacity must be at least one seat'],
      max: [500, 'Capacity cannot exceed 500 seats'],
    },
    bookedSeats: {
      type: [String],
      default: [],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

screeningSchema.index({ cinema: 1, auditorium: 1, startsAt: 1 }, { unique: true });

module.exports = mongoose.model('Screening', screeningSchema);
