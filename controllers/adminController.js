const User = require('../models/user');
const GlobalConfig = require('../models/globalConfig');
const Quote = require('../models/quote');

// ==========================================
// USER MANAGEMENT
// ==========================================

// 1. Get All Users (Kecuali Admin Pusat 'dap')
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({ username: { $ne: 'dap' } })
        .select('-password')
        .sort({ createdAt: -1 });
    res.json(users);
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
};

// 2. Approve / Revoke User
exports.toggleApproval = async (req, res) => {
  const { userId, approve } = req.body;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    user.isApproved = approve;
    await user.save();
    
    res.json({ success: true, message: `User ${approve ? 'Approved' : 'Revoked'}` });
  } catch (e) { 
    res.status(500).json({ error: e.message }); 
  }
};

// 3. Update User Role Only
exports.updateUserRole = async (req, res) => {
    const { userId, newRole } = req.body;
    try {
        await User.findByIdAndUpdate(userId, { role: newRole });
        res.json({ success: true, message: `Role changed to ${newRole}` });
    } catch(e) { 
        res.status(500).json({ error: e.message }); 
    }
};

// 4. Update User Detail Lengkap (Role, Coins, Token Limit)
exports.updateUserDetail = async (req, res) => {
    const { userId, role, coins, tokenLimit } = req.body;
    try {
        const user = await User.findById(userId);
        if(!user) return res.status(404).json({ message: 'User not found' });
        
        if(role) user.role = role;
        if(coins !== undefined) user.coins = parseInt(coins);
        if(tokenLimit !== undefined) user.tokenLimit = parseInt(tokenLimit);
        
        await user.save();
        res.json({ success: true, message: `User ${user.username} updated successfully!` });
    } catch(e) { 
        res.status(500).json({ error: e.message }); 
    }
};

// ==========================================
// SYSTEM CONFIGURATION & MAINTENANCE
// ==========================================

// 5. Get Global Config
exports.getConfig = async (req, res) => {
  try {
      let config = await GlobalConfig.findOne();
      if(!config) {
          config = await GlobalConfig.create({ 
              apiKeys: [], 
              maintenanceMode: false,
              maintenanceEndTime: null
          });
      }
      res.json(config);
  } catch (e) {
      res.status(500).json({ error: "Config Error" });
  }
};

// 6. Update Maintenance Mode & Timer
exports.updateMaintenance = async (req, res) => {
    const { enabled, endTime } = req.body; // endTime format ISO String
    
    try {
        let updateData = { maintenanceMode: enabled };
        
        // Jika ada timer, simpan. Jika dimatikan, reset timer.
        if (enabled && endTime) {
            updateData.maintenanceEndTime = new Date(endTime);
        } else if (!enabled) {
            updateData.maintenanceEndTime = null;
        }

        await GlobalConfig.findOneAndUpdate({}, updateData, { upsert: true });
        res.json({ success: true, maintenanceMode: enabled });
    } catch (e) {
        res.status(500).json({ error: "Failed to update maintenance" });
    }
};

// ==========================================
// API KEY MANAGEMENT
// ==========================================

// 7. Add API Key
exports.addApiKey = async (req, res) => {
  const { key } = req.body;
  try {
      let config = await GlobalConfig.findOne();
      if(!config) config = await GlobalConfig.create({});
      
      const exists = config.apiKeys.find(k => k.key === key);
      if(!exists) {
          config.apiKeys.push({ key, provider: 'openrouter', isActive: true });
          await config.save();
      }
      res.json(config.apiKeys);
  } catch (e) {
      res.status(500).json({ error: "Failed to add key" });
  }
};

// 8. Delete API Key
exports.deleteApiKey = async (req, res) => {
    try {
        let config = await GlobalConfig.findOne();
        if(config) {
            config.apiKeys = config.apiKeys.filter(k => k._id.toString() !== req.params.id);
            await config.save();
        }
        res.json(config ? config.apiKeys : []);
    } catch (e) {
        res.status(500).json({ error: "Failed to delete key" });
    }
};

// ==========================================
// QUOTES MANAGEMENT
// ==========================================

// 9. Add Quote
exports.addQuote = async (req, res) => {
    try {
        await Quote.create(req.body);
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ error: "Failed to add quote" });
    }
};

// 10. Get All Quotes
exports.getQuotes = async (req, res) => {
    try {
        const quotes = await Quote.find();
        res.json(quotes);
    } catch (e) {
        res.json([]);
    }
};

// 11. Delete Quote
exports.deleteQuote = async (req, res) => {
    try {
        await Quote.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ error: "Failed to delete quote" });
    }
};
