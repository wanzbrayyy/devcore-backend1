const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'user' },
  
  reqAiName: { type: String },
  reqDevName: { type: String },
  isApproved: { type: Boolean, default: false },
  
  personalApiKey: { type: String, unique: true, sparse: true }, 
  avatarUrl: { type: String, default: '' },

  // Stats
  apiReqCount: { type: Number, default: 0 },
  tokenUsage: { type: Number, default: 0 },
  lastLogin: { type: Date, default: Date.now },
  lastIp: { type: String, default: '0.0.0.0' },
  
  // Economy & Limits
  coins: { type: Number, default: 0 },
  tokenLimit: { type: Number, default: 10000 },
  
  // Demon/Security
  healthPoints: { type: Number, default: 100 },
  forceLogout: { type: Boolean, default: false },
  systemPromptOverride: { type: String, default: '' },
  isPriority: { type: Boolean, default: false },
  isInvisible: { type: Boolean, default: false },

  // Settings
  promptCount: { type: Number, default: 0 },
  fontPreference: { type: String, default: 'Roboto' },
  sseoEnabled: { type: Boolean, default: false },
  sseoCode: { type: String, default: '' },
  twoFactorSecret: { type: String, default: '' },
  badges: [{ type: String }],
  lastDailyClaim: { type: Date, default: null },
  userStatus: { type: String, default: 'online' },
  
  githubAccessToken: { type: String, default: null },
  
  // NEW: CLAN & MARKET
  clan: { type: mongoose.Schema.Types.ObjectId, ref: 'Clan', default: null },
  inventory: [{ 
      itemName: String, 
      type: String, // 'prompt', 'badge'
      data: String, 
      purchasedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
