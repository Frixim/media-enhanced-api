require("dotenv").config();

const REQUIRED_ENV_VARS = ["MONGODB_URI", "JWT_SECRET", "PORT", "NODE_ENV"];
const CLOUDINARY_VARS = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];

function validateEnv() {
  const missing = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    console.error("Missing required environment variables:");
    missing.forEach((key) => console.error(`  - ${key}`));
    console.error("\nCopy .env.example to .env and fill in the missing values, then restart.");
    process.exit(1);
  }

  if (process.env.JWT_SECRET.length < 16) {
    console.error("JWT_SECRET is too short. Use at least 16 characters (see README for a generator command).");
    process.exit(1);
  }

  // Cloudinary is optional, but it must be all or nothing
  const setCount = CLOUDINARY_VARS.filter((key) => process.env[key]).length;
  if (setCount > 0 && setCount < CLOUDINARY_VARS.length) {
    console.error("Cloudinary is partly configured. Set all of:");
    CLOUDINARY_VARS.forEach((key) => console.error(`  - ${key}`));
    process.exit(1);
  }

  console.log("All required environment variables are set.");
  console.log(
    setCount === CLOUDINARY_VARS.length
      ? "Image storage: Cloudinary"
      : "Image storage: local disk (files are lost when Render redeploys; set CLOUDINARY_* for permanent storage)"
  );
}

module.exports = { validateEnv };
