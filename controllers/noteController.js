const Note = require("../models/Note");

// Loads a note and enforces ownership.
// Sends 404 / 403 itself and returns null when access is not allowed.
async function findOwnedNote(req, res) {
  const note = await Note.findById(req.params.id);
  if (!note) {
    res.status(404).json({ error: "Note not found" });
    return null;
  }
  if (note.owner.toString() !== req.user.id) {
    res.status(403).json({ error: "You do not own this note" });
    return null;
  }
  return note;
}

// POST /api/notes
exports.createNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    if (!title) {
      return res.status(400).json({ error: "title is required" });
    }
    const note = await Note.create({ title, content, owner: req.user.id });
    res.status(201).json(note);
  } catch (err) {
    next(err);
  }
};

// GET /api/notes  (only the logged in user's notes)
exports.getNotes = async (req, res, next) => {
  try {
    const notes = await Note.find({ owner: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(notes);
  } catch (err) {
    next(err);
  }
};

// GET /api/notes/:id
exports.getNote = async (req, res, next) => {
  try {
    const note = await findOwnedNote(req, res);
    if (!note) return;
    res.status(200).json(note);
  } catch (err) {
    next(err);
  }
};

// PUT /api/notes/:id
exports.updateNote = async (req, res, next) => {
  try {
    const note = await findOwnedNote(req, res);
    if (!note) return;

    const { title, content } = req.body;
    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;

    await note.save();
    res.status(200).json(note);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/notes/:id
exports.deleteNote = async (req, res, next) => {
  try {
    const note = await findOwnedNote(req, res);
    if (!note) return;
    await note.deleteOne();
    res.status(200).json({ message: "Note deleted" });
  } catch (err) {
    next(err);
  }
};
