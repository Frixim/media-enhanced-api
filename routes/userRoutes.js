const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { uploadAvatar } = require("../config/upload");
const userController = require("../controllers/userController");

router.use(auth);

router.get("/me", userController.getMe);
router.put("/me/avatar", uploadAvatar, userController.uploadAvatar);

module.exports = router;
