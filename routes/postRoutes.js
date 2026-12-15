const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { uploadPostImages } = require("../config/upload");
const postController = require("../controllers/postController");

// auth runs first, so unauthenticated requests are rejected before any file is read
router.use(auth);

router.get("/", postController.getPosts);
router.post("/", uploadPostImages, postController.createPost);
router.get("/:id", postController.getPost);
router.delete("/:id", postController.deletePost);

module.exports = router;
