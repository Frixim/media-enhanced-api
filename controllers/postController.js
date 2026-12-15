const Post = require("../models/Post");
const { saveImage, deleteImage, getBaseUrl } = require("../services/storage");

// POST /api/posts   (form-data: title, content, images x up to 5)
exports.createPost = async (req, res, next) => {
  const saved = [];
  try {
    const { title, content } = req.body;
    if (!title) {
      return res.status(400).json({ error: "title is required" });
    }

    for (const file of req.files || []) {
      saved.push(await saveImage(file, "posts", getBaseUrl(req)));
    }

    const post = await Post.create({ title, content, images: saved, owner: req.user.id });
    res.status(201).json(post);
  } catch (err) {
    // roll back any images already stored for this failed request
    await Promise.all(saved.map((img) => deleteImage(img.publicId)));
    next(err);
  }
};

// GET /api/posts
exports.getPosts = async (req, res, next) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).populate("owner", "name avatar.url");
    res.status(200).json(posts);
  } catch (err) {
    next(err);
  }
};

// GET /api/posts/:id
exports.getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate("owner", "name avatar.url");
    if (!post) return res.status(404).json({ error: "Post not found" });
    res.status(200).json(post);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/posts/:id   (owner only)
exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Post not found" });
    if (post.owner.toString() !== req.user.id) {
      return res.status(403).json({ error: "You do not own this post" });
    }

    await Promise.all(post.images.map((img) => deleteImage(img.publicId)));
    await post.deleteOne();
    res.status(200).json({ message: "Post deleted" });
  } catch (err) {
    next(err);
  }
};
