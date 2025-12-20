const mongoose = require('mongoose');

const clanMessageSchema = mongoose.Schema({
  clan: { type: mongoose.Schema.Types.ObjectId, ref: 'Clan', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  username: { type: String, required: true },
  content: { type: String, required: true },
  role: { type: String, default: 'user' },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ClanMessage', clanMessageSchema);
