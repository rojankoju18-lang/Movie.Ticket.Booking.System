const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    description: { type: String, required: [true, "Description is required"], trim: true },
    genre: { type: String, required: [true, "Genre is required"], trim: true },
    duration: { type: Number, required: [true, "Duration is required"], min: [1, "Duration must be at least 1 minute"] },
    rating: { type: String, required: [true, "Rating is required"], trim: true }, // e.g. PG, PG-13
    posterUrl: { type: String, default: "" },
    releaseDate: { type: Date },
    status: { type: String, enum: ["nowShowing", "comingSoon"], default: "nowShowing" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Movie", movieSchema);