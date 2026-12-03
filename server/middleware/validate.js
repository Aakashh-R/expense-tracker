import mongoose from "mongoose";

// Validates req.body (or req.query / req.params) with a Zod schema.
// Clean data is available as req.validated
export const validate =
  (schema, source = "body") =>
  (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      return res.status(400).json({ success: false, message: "Validation failed", errors });
    }

    req.validated = result.data;
    next();
  };

// Checks that :id in the URL is a valid MongoDB ObjectId
export const validateObjectId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: "Invalid id" });
  }
  next();
};