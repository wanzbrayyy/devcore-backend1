const User = require('../models/user');
const GlobalMessage = require('../models/globalMessage');
const Clan = require('../models/clan');

// 1. LEADERBOARD
exports.getLeaderboard = async (req, res) => {
    try {
        const users = await User.find({})
            .sort({ tokenUsage: -1 })
            .limit(50)
            .select('username role tokenUsage badges avatarUrl userStatus coins');
        res.json(users || []);
    } catch (e) {
        res.json([]);
    }
};

// 2. GLOBAL CHAT
exports.getGlobalMessages = async (req, res) => {
    try {
        const msgs = await GlobalMessage.find({})
            .sort({ createdAt: -1 })
            .limit(50)
            .populate('user', 'avatarUrl badges');

        const mappedMsgs = msgs.map(m => ({
            _id: m._id,
            username: m.username,
            role: m.role,
            content: m.content,
            timestamp: m.timestamp,
            badges: m.user ? m.user.badges : m.badges,
            avatarUrl: m.user ? m.user.avatarUrl : '' 
        }));

        res.json(mappedMsgs.reverse());
    } catch (e) {
        res.json([]);
    }
};

// 3. SEND GLOBAL MESSAGE
exports.sendGlobalMessage = async (req, res) => {
    const { content } = req.body;
    if (!content || !content.trim()) return res.status(400).json({ error: "Empty content" });
    
    try {
        const msg = await GlobalMessage.create({
            user: req.user._id,
            username: req.user.username,
            role: req.user.role,
            badges: req.user.badges,
            content: content.trim(),
            timestamp: new Date()
        });
        res.json(msg);
    } catch (e) {
        res.status(500).json({ error: "Failed to send message" });
    }
};

// 4. GET USER PUBLIC PROFILE (FIXED: RETURN _ID)
exports.getUserPublicProfile = async (req, res) => {
    const { username } = req.params;
    try {
        const user = await User.findOne({ username: { $regex: new RegExp(`^${username}$`, 'i') } })
            .select('username role healthPoints tokenUsage badges avatarUrl userStatus clan createdAt coins')
            .populate('clan', 'name');

        if (!user) return res.status(404).json({ message: "User not found" });

        res.json({
            _id: user._id, // WAJIB ADA UNTUK PM
            username: user.username,
            role: user.role,
            health: user.healthPoints,
            tokens: user.tokenUsage,
            coins: user.coins,
            badges: user.badges,
            avatar: user.avatarUrl,
            status: user.userStatus,
            clan: user.clan ? user.clan.name : 'No Squad',
            joinedAt: user.createdAt
        });
    } catch (e) {
        res.status(500).json({ message: "Server Error" });
    }
};

// 5. CLAIM DAILY
exports.claimDaily = async (req, res) => {
    const user = req.user;
    const now = new Date();
    
    if (user.lastDailyClaim) {
        const last = new Date(user.lastDailyClaim);
        const isSameDay = last.getDate() === now.getDate() && 
                          last.getMonth() === now.getMonth() && 
                          last.getFullYear() === now.getFullYear();
        if (isSameDay) return res.status(400).json({ message: "Already claimed today." });
    }

    user.coins = (user.coins || 0) + 100;
    user.lastDailyClaim = now;
    if (!user.badges.includes('Loyalist')) user.badges.push('Loyalist');

    await user.save();
    res.json({ success: true, message: "+100 COINS ADDED!", coins: user.coins });
};

// 6. UPDATE STATUS
exports.updateStatus = async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user._id, { userStatus: req.body.status });
        res.json({ success: true });
    } catch(e) {
        res.status(500).json({ error: "Failed to update status" });
    }
};

// 7. UPLOAD CHAT MEDIA
exports.uploadChatMedia = async (req, res) => {
    if (!req.file || !req.file.path) return res.status(400).json({ message: 'No file uploaded' });
    res.json({ success: true, url: req.file.path });
};
