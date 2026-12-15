const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
const EXTENSIONS = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

function cloudinaryEnabled() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function getCloudinary() {
  const cloudinary = require("cloudinary").v2;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
  return cloudinary;
}

function getBaseUrl(req) {
  return `${req.protocol}://${req.get("host")}`;
}

// Saves one multer memory file. Returns { url, publicId }.
async function saveImage(file, folder, baseUrl) {
  if (cloudinaryEnabled()) {
    const cloudinary = getCloudinary();
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: `media-api/${folder}`, resource_type: "image" },
        (err, result) => {
          if (err) return reject(err);
          resolve({ url: result.secure_url, publicId: result.public_id });
        }
      );
      stream.end(file.buffer);
    });
  }

  await fs.promises.mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${crypto.randomUUID()}${EXTENSIONS[file.mimetype] || ""}`;
  await fs.promises.writeFile(path.join(UPLOAD_DIR, name), file.buffer);
  return { url: `${baseUrl}/uploads/${name}`, publicId: name };
}

// Best effort delete. Never throws.
async function deleteImage(publicId) {
  if (!publicId) return;
  try {
    if (cloudinaryEnabled()) {
      await getCloudinary().uploader.destroy(publicId);
    } else {
      await fs.promises.unlink(path.join(UPLOAD_DIR, path.basename(publicId)));
    }
  } catch (err) {
    // file already gone or storage unreachable, nothing more to do
  }
}

module.exports = { saveImage, deleteImage, getBaseUrl, UPLOAD_DIR };
