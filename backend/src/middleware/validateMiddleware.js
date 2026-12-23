const fs = require("fs");
const { body, validationResult } = require("express-validator");

exports.movieRules = [
  body("title").trim().notEmpty().withMessage("Title is required").bail()
    .isLength({ max: 100 }).withMessage("Title must not exceed 100 characters"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("genre").trim().notEmpty().withMessage("Genre is required"),
  body("duration").isInt({ min: 1, max: 500 }).withMessage("Duration must be between 1 and 500 minutes"),
  body("rating").trim().notEmpty().withMessage("Rating is required"),
  body("releaseDate").optional({ values: "falsy" }).isISO8601().withMessage("Release date must be a valid date"),
  body("posterUrl").optional({ values: "falsy" }).isURL().withMessage("Poster must be a valid URL"),
];

exports.validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  // Validation failed, so don't keep a poster that was already uploaded
  if (req.file) fs.unlink(req.file.path, () => {});

  return res.status(400).json({
    message: "Please correct the highlighted fields",
    errors: result.array().map((error) => ({
      field: error.path,
      message: error.msg,
    })),
  });
};