const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Requires: Authorization: Bearer <token>
// Missing or bad token -> 401
module.exports = async function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const userExists = await User.exists({ _id: payload.id });
    if (!userExists) {
      return res.status(401).json({ error: "User no longer exists" });
    }
    req.user = { id: payload.id };
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};
