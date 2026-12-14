import { Router } from "express";
import { getMovies, getMovie, createMovie, updateMovie, deleteMovie } from "../controllers/movieController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { validate, movieRules } from "../middleware/validateMiddleware.js";

const router = Router();

// Public: anyone can read
router.get("/", getMovies);
router.get("/:id", getMovie);

// Admin only: must be signed in AND have the admin role
router.post("/", protect, authorize("admin"), movieRules, validate, createMovie);
router.put("/:id", protect, authorize("admin"), movieRules, validate, updateMovie);
router.delete("/:id", protect, authorize("admin"), deleteMovie);

export default router;