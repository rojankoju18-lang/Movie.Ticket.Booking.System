const mongoose = require('mongoose');
const Movie = require('../models/movie');
const Screening = require('../models/Screening');
const { getSeatLabels } = require('../utils/seatLabels');

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

exports.getScreenings = asyncHandler(async (req, res) => {
  const filter = { startsAt: { $gt: new Date() } };
  if (req.query.movieId) {
    if (!mongoose.isValidObjectId(req.query.movieId)) {
      return res.status(400).json({ message: 'Invalid movie id' });
    }
    filter.movie = req.query.movieId;
  }

  const records = await Screening.find(filter)
    .populate('movie', 'title posterUrl duration rating')
    .sort({ startsAt: 1 });
  const screenings = records
    .filter((screening) => screening.bookedSeats.length < screening.capacity)
    .map((screening) => ({
      ...screening.toObject(),
      seatLabels: getSeatLabels(screening.capacity),
    }));
  res.json({ screenings });
});

exports.getAdminScreenings = asyncHandler(async (req, res) => {
  const screenings = await Screening.find()
    .populate('movie', 'title')
    .sort({ startsAt: 1 });
  res.json({ screenings });
});

exports.createScreening = asyncHandler(async (req, res) => {
  const { movieId, cinema, auditorium, startsAt, ticketPrice, currency, capacity } = req.body;
  const startDate = new Date(startsAt);
  const price = Number(ticketPrice);
  const seatCapacity = Number(capacity);

  if (!mongoose.isValidObjectId(movieId)) {
    return res.status(400).json({ message: 'Select a valid movie' });
  }
  if (typeof cinema !== 'string' || !cinema.trim() || cinema.trim().length > 100) {
    return res.status(400).json({ message: 'Cinema name is required and must be 100 characters or fewer' });
  }
  if (typeof auditorium !== 'string' || !auditorium.trim() || auditorium.trim().length > 50) {
    return res.status(400).json({ message: 'Auditorium is required and must be 50 characters or fewer' });
  }
  if (!startsAt || Number.isNaN(startDate.getTime()) || startDate <= new Date()) {
    return res.status(400).json({ message: 'Screening date and time must be in the future' });
  }
  if (!Number.isFinite(price) || price < 0) {
    return res.status(400).json({ message: 'Ticket price must be zero or greater' });
  }
  if (typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency.trim().toUpperCase())) {
    return res.status(400).json({ message: 'Enter a three-letter currency code' });
  }
  if (!Number.isInteger(seatCapacity) || seatCapacity < 1 || seatCapacity > 500) {
    return res.status(400).json({ message: 'Capacity must be between 1 and 500 seats' });
  }

  const movie = await Movie.findById(movieId);
  if (!movie) return res.status(404).json({ message: 'Movie not found' });

  try {
    const screening = await Screening.create({
      movie: movie._id,
      cinema: cinema.trim(),
      auditorium: auditorium.trim(),
      startsAt: startDate,
      ticketPrice: price,
      currency: currency.trim().toUpperCase(),
      capacity: seatCapacity,
      createdBy: req.user._id,
    });
    const populated = await screening.populate('movie', 'title');
    res.status(201).json({ screening: populated });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'A screening already exists for that cinema, auditorium, and time' });
    }
    throw error;
  }
});

exports.deleteScreening = asyncHandler(async (req, res) => {
  const screening = await Screening.findOneAndDelete({
    _id: req.params.id,
    bookedSeats: { $size: 0 },
  });
  if (!screening) {
    const existing = await Screening.exists({ _id: req.params.id });
    if (!existing) return res.status(404).json({ message: 'Screening not found' });
    return res.status(409).json({ message: 'This screening has bookings and cannot be deleted' });
  }
  res.json({ message: 'Screening deleted' });
});
