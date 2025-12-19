const mongoose = require('mongoose');

const globalMessageSchema = mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true }, // Cache username biar cepat
  role: { type: String, default: 'user' },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('GlobalMessage', globalMessageSchema);
