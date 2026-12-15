const multer = require("multer");

function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "File too large. Maximum size is 3MB per image" });
    }
    if (err.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({ error: "Too many files. A post can have at most 5 images" });
    }
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      const message =
        err.field === "images"
          ? "Too many files. A post can have at most 5 images"
          : `Unexpected file field "${err.field}". Use "avatar" or "images"`;
      return res.status(400).json({ error: message });
    }
    return res.status(400).json({ error: err.message });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ error: "Invalid id" });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: "Duplicate value" });
  }
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Something went wrong" });
}

module.exports = errorHandler;
