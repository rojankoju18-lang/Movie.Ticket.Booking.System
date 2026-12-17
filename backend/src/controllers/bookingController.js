const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Screening = require('../models/Screening');
const { getSeatLabels } = require('../utils/seatLabels');

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

exports.getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ count: bookings.length, bookings });
});

exports.createBooking = asyncHandler(async (req, res) => {
  const { screeningId, seats } = req.body;
  if (!mongoose.isValidObjectId(screeningId)) {
    return res.status(400).json({ message: 'Select a valid screening' });
  }
  if (!Array.isArray(seats) || seats.length < 1 || seats.length > 8) {
    return res.status(400).json({ message: 'Choose between 1 and 8 seats' });
  }
  if (seats.some((seat) => typeof seat !== 'string') || new Set(seats).size !== seats.length) {
    return res.status(400).json({ message: 'Seat selection contains invalid or duplicate seats' });
  }

  const screening = await Screening.findById(screeningId).populate('movie', 'title posterUrl');
  if (!screening) return res.status(404).json({ message: 'Screening not found' });
  if (!screening.movie) return res.status(404).json({ message: 'The movie for this screening no longer exists' });
  if (screening.startsAt <= new Date()) {
    return res.status(400).json({ message: 'This screening has already started' });
  }

  const seatLabels = new Set(getSeatLabels(screening.capacity));
  if (seats.some((seat) => !seatLabels.has(seat))) {
    return res.status(400).json({ message: 'One or more selected seats do not exist for this screening' });
  }

  const reservedScreening = await Screening.findOneAndUpdate(
    {
      _id: screening._id,
      startsAt: { $gt: new Date() },
      bookedSeats: { $nin: seats },
    },
    { $addToSet: { bookedSeats: { $each: seats } } },
    { new: true }
  );
  if (!reservedScreening) {
    return res.status(409).json({ message: 'One or more selected seats are no longer available. Please choose again.' });
  }

  let booking;
  try {
    [booking] = await Booking.create([{
      user: req.user._id,
      screening: screening._id,
      movie: screening.movie._id,
      movieTitle: screening.movie.title,
      posterUrl: screening.movie.posterUrl,
      cinema: screening.cinema,
      auditorium: screening.auditorium,
      startsAt: screening.startsAt,
      seats,
      ticketPrice: screening.ticketPrice,
      currency: screening.currency,
      totalPrice: screening.ticketPrice * seats.length,
    }]);
  } catch (error) {
    await Screening.updateOne(
      { _id: screening._id },
      { $pull: { bookedSeats: { $in: seats } } }
    );
    throw error;
  }
  res.status(201).json({ booking });
});
