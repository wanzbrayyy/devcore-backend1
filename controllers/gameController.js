const User = require('../models/user');
const GlobalMessage = require('../models/globalMessage');
const path = require('path');
const fs = require('fs');

exports.getLeaderboard = async (req, res) => {
    try {
        const users = await User.find({}).sort({ tokenUsage: -1 }).limit(50).select('username role tokenUsage badges avatarUrl userStatus coins');
        res.json(users || []);
    } catch (e) { res.json([]); }
};

exports.getGlobalMessages = async (req, res) => {
    try {
        const msgs = await GlobalMessage.find({}).sort({ createdAt: -1 }).limit(50);
        if (!msgs || msgs.length === 0) {
            return res.json([{ _id: "sys", username: "SYSTEM", role: "admin", content: "Welcome!", timestamp: new Date() }]);
        }
        res.json(msgs.reverse());
    } catch (e) { res.json([]); }
};

exports.sendGlobalMessage = async (req, res) => {
    const { content } = req.body;
    if (!content || !content.trim()) return res.status(400).json({ error: "Empty" });
    try {
        const msg = await GlobalMessage.create({
            user: req.user._id, username: req.user.username, role: req.user.role, content: content.trim(), timestamp: new Date()
        });
        res.json(msg);
    } catch (e) { res.status(500).json({ error: "Failed" }); }
};

exports.uploadChatMedia = async (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No file' });
    try {
        const baseUrl = `${req.protocol}://${req.get('host')}`;
        const fileUrl = `${baseUrl}/uploads/chat/${req.file.filename}`;
        res.json({ success: true, url: fileUrl });
    } catch (e) { res.status(500).json({ message: 'Error' }); }
};

// UPDATE: CLAIM DAILY COINS (50 Coins)
exports.claimDaily = async (req, res) => {
    const user = req.user;
    const now = new Date();
    
    if (user.lastDailyClaim) {
        const last = new Date(user.lastDailyClaim);
        if (last.toDateString() === now.toDateString()) {
            return res.status(400).json({ message: "Already claimed today." });
        }
    }

    user.coins = (user.coins || 0) + 50; // Tambah 50 Coin
    user.lastDailyClaim = now;
    if (!user.badges.includes('Loyalist')) user.badges.push('Loyalist');

    await user.save();
    res.json({ success: true, message: "+50 COINS RECEIVED!", coins: user.coins });
};

exports.updateStatus = async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user._id, { userStatus: req.body.status });
        res.json({ success: true });
    } catch(e) { res.status(500).json({ error: "Failed" }); }
};
