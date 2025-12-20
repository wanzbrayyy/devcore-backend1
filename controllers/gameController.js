const User = require('../models/user');
const GlobalMessage = require('../models/globalMessage');
const Clan = require('../models/clan');

// 1. LEADERBOARD
// Menampilkan top 50 user berdasarkan Token Usage, termasuk info koin dan status
exports.getLeaderboard = async (req, res) => {
    try {
        const users = await User.find({})
            .sort({ tokenUsage: -1 })
            .limit(50)
            .select('username role tokenUsage badges avatarUrl userStatus coins');
        
        res.json(users || []);
    } catch (e) {
        console.error("Leaderboard Error:", e);
        res.json([]); // Return kosong agar aplikasi tidak crash
    }
};

// 2. GLOBAL CHAT (GET MESSAGES)
// Mengambil chat history + Data User (Avatar & Badges) terbaru
exports.getGlobalMessages = async (req, res) => {
    try {
        const msgs = await GlobalMessage.find({})
            .sort({ createdAt: -1 })
            .limit(50)
            .populate('user', 'avatarUrl badges'); // Populate agar avatar update realtime

        // Mapping data agar aman jika user sudah terhapus
        const mappedMsgs = msgs.map(m => ({
            _id: m._id,
            username: m.username,
            role: m.role,
            content: m.content,
            timestamp: m.timestamp,
            // Gunakan badge/avatar dari user yang dipopulate, atau fallback ke data lama pesan
            badges: m.user ? m.user.badges : m.badges,
            avatarUrl: m.user ? m.user.avatarUrl : '' 
        }));

        res.json(mappedMsgs.reverse()); // Urutkan dari lama ke baru
    } catch (e) {
        console.error("Chat Error:", e);
        res.json([]);
    }
};

// 3. SEND GLOBAL MESSAGE
// Menyimpan pesan baru ke database
exports.sendGlobalMessage = async (req, res) => {
    const { content } = req.body;
    if (!content || !content.trim()) return res.status(400).json({ error: "Empty content" });
    
    try {
        const msg = await GlobalMessage.create({
            user: req.user._id,
            username: req.user.username,
            role: req.user.role,
            badges: req.user.badges, // Simpan snapshot badge saat ini
            content: content.trim(),
            timestamp: new Date()
        });
        res.json(msg);
    } catch (e) {
        res.status(500).json({ error: "Failed to send message" });
    }
};

// 4. GET USER PUBLIC PROFILE (FITUR BARU UNTUK MENTION)
// Mengambil data publik saat @username diklik
exports.getUserPublicProfile = async (req, res) => {
    const { username } = req.params;
    try {
        // Cari user (Case Insensitive)
        const user = await User.findOne({ username: { $regex: new RegExp(`^${username}$`, 'i') } })
            .select('username role healthPoints tokenUsage badges avatarUrl userStatus clan createdAt coins')
            .populate('clan', 'name'); // Ambil nama clan jika ada

        if (!user) return res.status(404).json({ message: "User not found" });

        // Return data publik yang aman
        res.json({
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
        console.error("Profile Fetch Error:", e);
        res.status(500).json({ message: "Server Error" });
    }
};

// 5. CLAIM DAILY REWARD
// Logika klaim koin harian
exports.claimDaily = async (req, res) => {
    const user = req.user;
    const now = new Date();
    
    // Cek apakah sudah klaim hari ini
    if (user.lastDailyClaim) {
        const last = new Date(user.lastDailyClaim);
        const isSameDay = last.getDate() === now.getDate() && 
                          last.getMonth() === now.getMonth() && 
                          last.getFullYear() === now.getFullYear();
        
        if (isSameDay) {
            return res.status(400).json({ message: "You have already claimed today's supply." });
        }
    }

    // Beri Hadiah
    user.coins = (user.coins || 0) + 100; // Tambah 100 Koin
    user.lastDailyClaim = now;
    
    // Tambah Badge Loyalist jika belum punya
    if (!user.badges.includes('Loyalist')) {
        user.badges.push('Loyalist');
    }

    await user.save();
    res.json({ success: true, message: "+100 COINS ADDED!", coins: user.coins });
};

// 6. UPDATE USER STATUS
// Mengubah status (Online, Idle, DND)
exports.updateStatus = async (req, res) => {
    try {
        await User.findByIdAndUpdate(req.user._id, { userStatus: req.body.status });
        res.json({ success: true });
    } catch(e) {
        res.status(500).json({ error: "Failed to update status" });
    }
};

// 7. UPLOAD CHAT MEDIA
// Menangani upload gambar/gif di chat
exports.uploadChatMedia = async (req, res) => {
    // Cek apakah file ada (Middleware Multer Cloudinary sudah memprosesnya)
    if (!req.file || !req.file.path) {
        return res.status(400).json({ message: 'No file uploaded' });
    }
    
    // Cloudinary otomatis mengembalikan URL file di req.file.path
    res.json({ success: true, url: req.file.path });
};
