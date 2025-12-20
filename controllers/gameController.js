const User = require('../models/user');
const GlobalMessage = require('../models/globalMessage');

// LEADERBOARD (Include Coins)
exports.getLeaderboard = async (req, res) => {
    try {
        const users = await User.find({})
            .sort({ tokenUsage: -1 })
            .limit(20)
            .select('username role tokenUsage badges avatarUrl userStatus coins');
        res.json(users || []);
    } catch (e) { res.json([]); }
};

// GLOBAL CHAT (Include Badges & Avatar)
exports.getGlobalMessages = async (req, res) => {
    try {
        const msgs = await GlobalMessage.find({})
            .sort({ createdAt: -1 })
            .limit(50)
            .populate('user', 'avatarUrl badges');

        const mapped = msgs.map(m => ({
            _id: m._id,
            username: m.username,
            role: m.role,
            content: m.content,
            timestamp: m.timestamp,
            badges: m.user ? m.user.badges : [],
            avatarUrl: m.user ? m.user.avatarUrl : ''
        }));
        
        res.json(mapped.reverse());
    } catch (e) { res.json([]); }
};

exports.sendGlobalMessage = async (req, res) => {
    const { content } = req.body;
    if (!content || !content.trim()) return res.status(400).json({ error: "Empty" });
    try {
        const msg = await GlobalMessage.create({
            user: req.user._id, username: req.user.username, role: req.user.role, 
            content: content.trim(), timestamp: new Date()
        });
        res.json(msg);
    } catch (e) { res.status(500).json({ error: "Failed" }); }
};

// DAILY CLAIM (KOIN)
exports.claimDaily = async (req, res) => {
    const user = req.user;
    const now = new Date();
    
    if (user.lastDailyClaim) {
        const last = new Date(user.lastDailyClaim);
        if (last.toDateString() === now.toDateString()) {
            return res.status(400).json({ message: "You have already claimed today's supply." });
        }
    }

    user.coins = (user.coins || 0) + 50; // Tambah 50 Koin
    user.lastDailyClaim = now;
    if (!user.badges.includes('Loyalist')) user.badges.push('Loyalist');

    await user.save();
    res.json({ success: true, message: "Supply Drop: +50 Coins Added!", coins: user.coins });
};

exports.updateStatus = async (req, res) => {
    await User.findByIdAndUpdate(req.user._id, { userStatus: req.body.status });
    res.json({ success: true });
};

exports.uploadChatMedia = async (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No file' });
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    res.json({ success: true, url: `${baseUrl}/uploads/chat/${req.file.filename}` });
};
