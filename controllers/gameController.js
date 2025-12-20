const User = require('../models/user');
const GlobalMessage = require('../models/globalMessage');

exports.getLeaderboard = async (req, res) => {
    try {
        const users = await User.find({}).sort({ tokenUsage: -1 }).limit(50).select('username role tokenUsage badges avatarUrl userStatus coins');
        res.json(users || []);
    } catch (e) { res.json([]); }
};

exports.getGlobalMessages = async (req, res) => {
    try {
        const msgs = await GlobalMessage.find({}).sort({ createdAt: -1 }).limit(50).populate('user', 'avatarUrl badges');
        const mappedMsgs = msgs.map(m => ({
            _id: m._id, username: m.username, role: m.role, content: m.content, timestamp: m.timestamp,
            badges: m.user ? m.user.badges : m.badges,
            avatarUrl: m.user ? m.user.avatarUrl : '' 
        }));
        res.json(mappedMsgs.reverse());
    } catch (e) { res.json([]); }
};

exports.sendGlobalMessage = async (req, res) => {
    const { content } = req.body;
    if (!content || !content.trim()) return res.status(400).json({ error: "Empty" });
    try {
        const msg = await GlobalMessage.create({
            user: req.user._id, username: req.user.username, role: req.user.role, 
            badges: req.user.badges, content: content.trim(), timestamp: new Date()
        });
        res.json(msg);
    } catch (e) { res.status(500).json({ error: "Failed" }); }
};

exports.claimDaily = async (req, res) => {
    const user = req.user;
    const now = new Date();
    if (user.lastDailyClaim) {
        const last = new Date(user.lastDailyClaim);
        if (last.toDateString() === now.toDateString()) return res.status(400).json({ message: "Already claimed today." });
    }
    user.coins = (user.coins || 0) + 50;
    user.lastDailyClaim = now;
    if (!user.badges.includes('Loyalist')) user.badges.push('Loyalist');
    await user.save();
    res.json({ success: true, message: "+50 COINS ADDED!", newLimit: user.tokenLimit });
};

exports.updateStatus = async (req, res) => {
    await User.findByIdAndUpdate(req.user._id, { userStatus: req.body.status });
    res.json({ success: true });
};

// --- UPLOAD CHAT MEDIA (CLOUDINARY) ---
exports.uploadChatMedia = async (req, res) => {
    if (!req.file || !req.file.path) return res.status(400).json({ message: 'No file uploaded' });
    
    // Return URL langsung dari Cloudinary
    res.json({ success: true, url: req.file.path });
};
