const Movie = require("../models/movie.js");
const Screening = require("../models/Screening.js");

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

// READ all: GET /api/movies  (optional ?status=nowShowing or comingSoon)
exports.getMovies = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const movies = await Movie.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: movies.length, movies });
});

// READ one: GET /api/movies/:id
exports.getMovie = asyncHandler(async (req, res, next) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return res.status(404).json({ message: "Movie not found" });
  res.json({ success: true, movie });
});

// CREATE: POST /api/movies  (admin only)
exports.createMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, movie });
});

// UPDATE: PUT /api/movies/:id  (admin only)
exports.updateMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, {
    new: true,            // return the updated movie
    runValidators: true,  // apply the schema rules to the new data
  });
  if (!movie) return res.status(404).json({ message: "Movie not found" });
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
  res.json({ success: true, message: "Movie deleted" });
});