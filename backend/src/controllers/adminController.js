const Movie = require('../models/movie');
const Screening = require('../models/Screening');
const Booking = require('../models/Booking');
const User = require('../models/User');

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

// GET /api/admin/stats: numbers for the dashboard
exports.getStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const [users, admins, nowShowing, comingSoon, upcomingScreenings, bookings, revenue, recentBookings] =
    await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'admin' }),
      Movie.countDocuments({ status: 'nowShowing' }),
      Movie.countDocuments({ status: 'comingSoon' }),
      Screening.countDocuments({ startsAt: { $gt: now } }),
      Booking.countDocuments(),
      Booking.aggregate([{ $group: { _id: '$currency', total: { $sum: '$totalPrice' } } }]),
      Booking.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email'),
    ]);

  res.json({
    stats: {
      users,
      admins,
      movies: { nowShowing, comingSoon },
      upcomingScreenings,
      bookings,
      revenue: revenue.map((r) => ({ currency: r._id, total: r.total })),
    },
    recentBookings,
  });
});

// PATCH /api/admin/movies/:id/release: put a movie on sale
exports.releaseMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return res.status(404).json({ message: 'Movie not found' });
  if (movie.status === 'nowShowing') {
    return res.status(409).json({ message: 'This movie is already released' });
  }

  movie.status = 'nowShowing';
  if (!movie.releaseDate || movie.releaseDate > new Date()) movie.releaseDate = new Date();
  await movie.save();
  res.json({ message: 'Movie released', movie });
});

// PATCH /api/admin/movies/:id/unrelease: take a movie off sale
exports.unreleaseMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return res.status(404).json({ message: 'Movie not found' });
  if (movie.status === 'comingSoon') {
    return res.status(409).json({ message: 'This movie is already marked as coming soon' });
  }
  movie.status = 'comingSoon';
  await movie.save();
  res.json({ message: 'Movie moved back to Coming Soon', movie });
});

// GET /api/admin/bookings?page=1&limit=20
exports.getBookings = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

  const [total, bookings] = await Promise.all([
    Booking.countDocuments(),
    Booking.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('user', 'name email'),
  ]);
  res.json({ total, page, pages: Math.ceil(total / limit), bookings });
});

// DELETE /api/admin/bookings/:id: cancel a booking and free its seats
exports.cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findByIdAndDelete(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found' });

  await Screening.updateOne(
    { _id: booking.screening },
    { $pull: { bookedSeats: { $in: booking.seats } } }
  );
  res.json({ message: 'Booking cancelled and seats released' });
});

// GET /api/admin/users
exports.getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ count: users.length, users });
});

// PATCH /api/admin/users/:id/role   body: { "role": "admin" | "user" }
exports.updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['user', 'admin'].includes(role)) {
    return res.status(400).json({ message: 'Role must be user or admin' });
  }
  if (req.params.id === String(req.user._id)) {
    return res.status(400).json({ message: 'You cannot change your own role' });
  }
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user });
});

// DELETE /api/admin/users/:id
exports.deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === String(req.user._id)) {
    return res.status(400).json({ message: 'You cannot delete your own account' });
  }
  if (await Booking.exists({ user: req.params.id })) {
    return res.status(409).json({ message: 'This user has bookings. Cancel them first, then delete the user' });
  }
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ message: 'User deleted' });
});