const mongoose = require('mongoose');

const solutionSchema = new mongoose.Schema({
  solver: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  solutionText: { type: String, required: true },
  isAccepted: { type: Boolean, default: false },
  timestamp: { type: Date, default: Date.now }
});

const bountySchema = new mongoose.Schema({
  creator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  description: { type: String, required: true },
  imageUrl: { type: String, default: '' },
  reward: { type: Number, required: true },
  status: { type: String, default: 'OPEN' }, // OPEN, SOLVED
  solutions: [solutionSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Bounty', bountySchema);
