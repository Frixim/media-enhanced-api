const multer = require("multer");

const MAX_FILE_SIZE = 3 * 1024 * 1024; // strict 3MB limit per image
const MAX_POST_IMAGES = 5;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: MAX_POST_IMAGES },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      const err = new Error("Only JPEG, PNG and WebP images are allowed");
      err.status = 400;
      return cb(err);
    }
    cb(null, true);
  },
});

module.exports = {
  uploadAvatar: upload.single("avatar"),
  uploadPostImages: upload.array("images", MAX_POST_IMAGES),
  MAX_FILE_SIZE,
  MAX_POST_IMAGES,
};
