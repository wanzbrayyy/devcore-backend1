const User = require('../models/user');
const PrivateMessage = require('../models/privateMessage');

// GET CONVERSATION LIST (Orang yg pernah chat)
exports.getConversations = async (req, res) => {
    try {
        const userId = req.user._id;
        // Cari pesan dimana user adalah sender atau receiver
        const messages = await PrivateMessage.find({
            $or: [{ sender: userId }, { receiver: userId }]
        }).sort({ timestamp: -1 }).populate('sender receiver', 'username avatarUrl role');

        const map = new Map();
        
        messages.forEach(msg => {
            const otherUser = msg.sender._id.equals(userId) ? msg.receiver : msg.sender;
            if(!otherUser) return; // Handle user deleted
            
            const key = otherUser._id.toString();
            if (!map.has(key)) {
                map.set(key, {
                    user: otherUser,
                    lastMessage: msg.content,
                    timestamp: msg.timestamp,
                    unread: !msg.isRead && msg.receiver._id.equals(userId)
                });
            }
        });

        res.json(Array.from(map.values()));
    } catch (e) { res.status(500).json({ error: e.message }); }
};

// GET MESSAGES WITH SPECIFIC USER
exports.getMessages = async (req, res) => {
    const { targetId } = req.params;
    try {
        const msgs = await PrivateMessage.find({
            $or: [
                { sender: req.user._id, receiver: targetId },
                { sender: targetId, receiver: req.user._id }
            ]
        }).sort({ timestamp: 1 });
        
        // Mark as read
        await PrivateMessage.updateMany(
            { sender: targetId, receiver: req.user._id, isRead: false },
            { isRead: true }
        );

        res.json(msgs);
    } catch (e) { res.status(500).json([]); }
};

// SEND PM
exports.sendMessage = async (req, res) => {
    const { targetId, content } = req.body;
    if (!content.trim()) return res.status(400).json({ error: "Empty" });

    try {
        const msg = await PrivateMessage.create({
            sender: req.user._id,
            receiver: targetId,
            content: content
        });
        res.json(msg);
    } catch (e) { res.status(500).json({ error: "Failed" }); }
};
