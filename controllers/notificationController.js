const Notification = require('../models/notification');

exports.getNotifications = async (req, res) => {
    try {
        const notifs = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20);
        res.json(notifs);
    } catch (e) { res.json([]); }
};

exports.readAll = async (req, res) => {
    await Notification.updateMany({ user: req.user._id }, { isRead: true });
    res.json({ success: true });
};
