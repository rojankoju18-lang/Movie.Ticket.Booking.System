const express = require("express");
const router = express.Router();
const { getMovies, getMovie, createMovie, updateMovie, deleteMovie } = require("../controllers/movieController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { validate, movieRules } = require("../middleware/validateMiddleware");
const { uploadPoster } = require("../middleware/uploadMiddleware");

// Public: anyone can read
router.get("/", getMovies);
router.get("/:id", getMovie);

// Admin only: must be signed in AND have the admin role.
// POST and PUT accept multipart/form-data with an optional "poster" image file.
router.post("/", protect, authorize("admin"), uploadPoster, movieRules, validate, createMovie);
router.put("/:id", protect, authorize("admin"), uploadPoster, movieRules, validate, updateMovie);
router.delete("/:id", protect, authorize("admin"), deleteMovie);

module.exports = router;