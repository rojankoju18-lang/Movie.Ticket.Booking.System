const Movie = require("../models/movie.js");
const Screening = require("../models/Screening.js");
const { posterUrlFor, removePoster, discardUpload } = require("../middleware/uploadMiddleware");

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

// Fields an admin may set directly. Status changes only through release / unrelease.
const pick = (body) => {
  const { title, description, genre, duration, rating, releaseDate } = body;
  return { title, description, genre, duration, rating, releaseDate };
};

// READ all: GET /api/movies  (optional ?status=nowShowing or comingSoon)
exports.getMovies = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const movies = await Movie.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: movies.length, movies });
});

// READ one: GET /api/movies/:id
exports.getMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return res.status(404).json({ message: "Movie not found" });
  res.json({ success: true, movie });
});

// CREATE: POST /api/movies  (admin only, multipart/form-data, poster file optional)
// New movies start as "comingSoon" until an admin releases them.
exports.createMovie = asyncHandler(async (req, res) => {
  const data = { ...pick(req.body), status: "comingSoon", createdBy: req.user._id };
  if (req.file) data.posterUrl = posterUrlFor(req);
  else if (req.body.posterUrl) data.posterUrl = req.body.posterUrl;

  try {
    const movie = await Movie.create(data);
    res.status(201).json({ success: true, movie });
  } catch (error) {
    discardUpload(req);
    throw error;
  }
});

// UPDATE: PUT /api/movies/:id  (admin only, a new poster file replaces the old one)
exports.updateMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) {
    discardUpload(req);
    return res.status(404).json({ message: "Movie not found" });
  }

  const oldPoster = movie.posterUrl;
  movie.set(pick(req.body));
  if (req.file) movie.posterUrl = posterUrlFor(req);
  else if (req.body.posterUrl !== undefined) movie.posterUrl = req.body.posterUrl;

  try {
    await movie.save();
  } catch (error) {
    discardUpload(req);
    throw error;
  }
  if (req.file) removePoster(oldPoster);
  res.json({ success: true, movie });
});

// DELETE: DELETE /api/movies/:id  (admin only)
exports.deleteMovie = asyncHandler(async (req, res) => {
  const hasScreenings = await Screening.exists({ movie: req.params.id });
  if (hasScreenings) {
    return res.status(409).json({ message: "Delete its screenings before deleting this movie" });
  }
  const movie = await Movie.findByIdAndDelete(req.params.id);
  if (!movie) return res.status(404).json({ message: "Movie not found" });
  removePoster(movie.posterUrl);
  res.json({ success: true, message: "Movie deleted" });
});