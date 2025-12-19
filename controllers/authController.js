const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const generateToken = (id) => jwt.sign({ id }, 'DEVCORE_SECRET', { expiresIn: '30d' });

exports.registerUser = async (req, res) => {
  const { username, password, aiName, devName } = req.body;
  try {
    const userExists = await User.findOne({ username });
    if (userExists) return res.status(400).json({ message: 'Username taken' });
    
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;
    const twoFactorSecret = crypto.randomBytes(10).toString('hex').toUpperCase();
    const sseoCode = crypto.randomBytes(3).toString('hex').toUpperCase();

    const user = await User.create({
      username, password: hashedPassword, reqAiName: aiName, reqDevName: devName, 
      isApproved: false, avatarUrl, twoFactorSecret, sseoCode
    });
    res.status(201).json({ _id: user._id, username: user.username });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.loginUser = async (req, res) => {
  const { username, password, sseoCode, method } = req.body;
  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: 'User not found' });

    if (user.healthPoints <= 0 && user.role !== 'admin') {
        return res.status(403).json({ message: 'ACCOUNT_BANNED' });
    }

    let isValid = false;
    if (method === 'sseo') {
        if (user.sseoEnabled && user.sseoCode === sseoCode) isValid = true;
    } else {
        if (await bcrypt.compare(password, user.password)) isValid = true;
    }

    if (isValid) {
      user.lastLogin = new Date();
      user.lastIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      user.forceLogout = false;
      if(!user.twoFactorSecret) user.twoFactorSecret = crypto.randomBytes(10).toString('hex').toUpperCase();
      if(!user.sseoCode) user.sseoCode = crypto.randomBytes(3).toString('hex').toUpperCase();
      await user.save();

      const healthStr = `${user.healthPoints}% (${user.healthPoints > 50 ? 'HEALTHY' : 'CRITICAL'})`;

      res.json({
        _id: user._id,
        username: user.username,
        role: user.role,
        aiName: user.isApproved ? user.reqAiName : 'DevCORE',
        devName: user.isApproved ? user.reqDevName : 'XdpzQ',
        isApproved: user.isApproved,
        avatarUrl: user.avatarUrl,
        personalApiKey: user.personalApiKey,
        apiReqCount: user.apiReqCount,
        tokenUsage: user.tokenUsage,
        lastLogin: user.lastLogin,
        healthStatus: healthStr,
        fontPreference: user.fontPreference || 'Roboto',
        sseoEnabled: user.sseoEnabled,
        token: generateToken(user._id)
      });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if(user) {
            let needsSave = false;
            if(!user.twoFactorSecret) { user.twoFactorSecret = crypto.randomBytes(10).toString('hex').toUpperCase(); needsSave = true; }
            if(!user.sseoCode) { user.sseoCode = crypto.randomBytes(3).toString('hex').toUpperCase(); needsSave = true; }
            if(needsSave) await user.save();

            const healthStr = `${user.healthPoints}% (${user.healthPoints > 50 ? 'HEALTHY' : 'CRITICAL'})`;
            res.json({ ...user.toObject(), healthStatus: healthStr });
        } else { res.status(404).json({ message: 'User not found' }); }
    } catch (e) { res.status(500).json({ message: 'Server Error' }); }
};

exports.changePassword = async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    if (user && (await bcrypt.compare(oldPassword, user.password))) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        await user.save();
        res.json({ message: 'Password Updated' });
    } else { res.status(400).json({ message: 'Invalid Old Password' }); }
};

exports.generateUserApiKey = async (req, res) => {
    const user = await User.findById(req.user._id);
    const newKey = 'dv-' + crypto.randomBytes(16).toString('hex');
    user.personalApiKey = newKey;
    await user.save();
    res.json({ apiKey: newKey });
};

exports.updateSettings = async (req, res) => {
    const { font, sseoEnabled, sseoCodeNew } = req.body;
    const user = await User.findById(req.user._id);
    if(font) user.fontPreference = font;
    if(sseoEnabled !== undefined) user.sseoEnabled = sseoEnabled;
    if(sseoCodeNew) user.sseoCode = sseoCodeNew;
    await user.save();
    res.json({ success: true, user });
};

// --- FITUR BARU: UPLOAD AVATAR ---
exports.uploadAvatar = async (req, res) => {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    
    try {
        const user = await User.findById(req.user._id);
        
        // Hapus avatar lama jika bukan default DiceBear
        if (user.avatarUrl && !user.avatarUrl.includes('dicebear.com')) {
            const oldPath = path.join(__dirname, '../public', user.avatarUrl.replace(/^.*\/uploads/, 'uploads'));
            if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }

        // Construct URL baru
        // Format: http://IP:PORT/uploads/avatars/filename
        const baseUrl = `${req.protocol}://${req.get('host')}`;
        const newAvatarUrl = `${baseUrl}/uploads/avatars/${req.file.filename}`;
        
        user.avatarUrl = newAvatarUrl;
        await user.save();
        
        res.json({ success: true, avatarUrl: newAvatarUrl });
    } catch (e) {
        res.status(500).json({ message: 'Upload Failed', error: e.message });
    }
};
