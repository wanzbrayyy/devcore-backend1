const mongoose = require('mongoose');

const globalMessageSchema = mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  role: { type: String, default: 'user' },
  badges: [{ type: String }], // Store badges snapshot
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('GlobalMessage', globalMessageSchema);
