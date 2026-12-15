const User = require("../models/User");
const { saveImage, deleteImage, getBaseUrl } = require("../services/storage");

// GET /api/users/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar ? user.avatar.url : null,
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/users/me/avatar   (form-data field: avatar, one file, max 3MB)
exports.uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'avatar file is required (form-data field "avatar")' });
    }

    const saved = await saveImage(req.file, "avatars", getBaseUrl(req));

    // returns the document as it was BEFORE the update, so we can clean up the old file
    const previous = await User.findByIdAndUpdate(req.user.id, {
      $set: { avatar: { url: saved.url, publicId: saved.publicId } },
    });
    await deleteImage(previous && previous.avatar && previous.avatar.publicId);

    res.status(200).json({ message: "Avatar updated", avatar: saved.url });
  } catch (err) {
    next(err);
  }
};
