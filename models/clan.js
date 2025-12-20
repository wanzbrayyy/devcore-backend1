const mongoose = require('mongoose');

const clanSchema = mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, default: "We are legion." },
  leader: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  avatarUrl: { type: String, default: '' }, // NEW FIELD
  
  // War Stats
  hp: { type: Number, default: 1000 },
  maxHp: { type: Number, default: 1000 },
  wins: { type: Number, default: 0 },
  totalTokens: { type: Number, default: 0 },
  
  isWarActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Clan', clanSchema);
