const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  text: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  caption: { type: String },
  mediaUrl: { type: String }, // Gambar/Video
  mediaType: { type: String, default: 'image' }, // 'image' or 'video'
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Upvotes
  comments: [commentSchema], // Injections
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Post', postSchema);
