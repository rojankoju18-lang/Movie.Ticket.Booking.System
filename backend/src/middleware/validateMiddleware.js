export const movieRules = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("description").trim().notEmpty().withMessage("Description is required"),
  body("genre").trim().notEmpty().withMessage("Genre is required"),
  body("duration").isInt({ min: 1 }).withMessage("Duration must be a whole number of minutes"),
  body("rating").trim().notEmpty().withMessage("Rating is required"),
  body("status").optional().isIn(["nowShowing", "comingSoon"]).withMessage("Status must be nowShowing or comingSoon"),
  body("posterUrl").optional({ values: "falsy" }).isURL().withMessage("Poster must be a valid URL"),
];