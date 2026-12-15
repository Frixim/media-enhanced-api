const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const noteController = require("../controllers/noteController");

// Every notes route requires a valid token
router.use(auth);

router.get("/", noteController.getNotes);
router.post("/", noteController.createNote);
router.get("/:id", noteController.getNote);
router.put("/:id", noteController.updateNote);
router.delete("/:id", noteController.deleteNote);

module.exports = router;
