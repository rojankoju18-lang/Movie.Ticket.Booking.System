import Movie from "../models/Movie.js";
import AppError from "../utils/AppError.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

// READ all: GET /api/movies  (optional ?status=nowShowing or comingSoon)
export const getMovies = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const movies = await Movie.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, count: movies.length, movies });
});

// READ one: GET /api/movies/:id
export const getMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) throw new AppError("Movie not found", 404);
  res.json({ success: true, movie });
});

// CREATE: POST /api/movies  (admin only)
export const createMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, movie });
});

// UPDATE: PUT /api/movies/:id  (admin only)
export const updateMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, {
    new: true,            // return the updated movie
    runValidators: true,  // apply the schema rules to the new data
  });
  if (!movie) throw new AppError("Movie not found", 404);
  res.json({ success: true, movie });
});

// DELETE: DELETE /api/movies/:id  (admin only)
export const deleteMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findByIdAndDelete(req.params.id);
  if (!movie) throw new AppError("Movie not found", 404);
  res.json({ success: true, message: "Movie deleted" });
});