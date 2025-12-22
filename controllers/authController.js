const User = require('../models/user');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const connectDB = require('../config/db'); // Pastikan connect DB dipanggil

const generateToken = (id) => jwt.sign({ id }, 'DEVCORE_SECRET', { expiresIn: '30d' });

exports.registerUser = async (req, res) => {
  await connectDB();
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
  await connectDB();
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
      // Fix: Ambil IP dengan aman di Vercel
      const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      user.lastIp = ip;
      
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
  } catch (error) { 
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server Error during Login" }); 
  }
};

exports.getMe = async (req, res) => {
    await connectDB();
    try {
        // req.user._id dari middleware
        const user = await User.findById(req.user._id).select('-password');
        if(user) {
            let needsSave = false;
            if(!user.twoFactorSecret) { user.twoFactorSecret = crypto.randomBytes(10).toString('hex').toUpperCase(); needsSave = true; }
            if(!user.sseoCode) { user.sseoCode = crypto.randomBytes(3).toString('hex').toUpperCase(); needsSave = true; }
            if(needsSave) await user.save();

            const healthStr = `${user.healthPoints}% (${user.healthPoints > 50 ? 'HEALTHY' : 'CRITICAL'})`;
            
            // Konversi ke object dan kirim
            const userObj = user.toObject();
            userObj.healthStatus = healthStr;
            
            res.json(userObj);
        } else { 
            res.status(404).json({ message: 'User not found' }); 
        }
    } catch (e) { 
        console.error("GetMe Error:", e);
        res.status(500).json({ message: 'Server Error' }); 
    }
};

exports.changePassword = async (req, res) => {
    await connectDB();
    const { oldPassword, newPassword } = req.body;
    try {
        const user = await User.findById(req.user._id);
        if (user && (await bcrypt.compare(oldPassword, user.password))) {
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(newPassword, salt);
            await user.save();
            res.json({ message: 'Password Updated' });
        } else { res.status(400).json({ message: 'Invalid Old Password' }); }
    } catch(e) { res.status(500).json({ message: e.message }); }
};

exports.generateUserApiKey = async (req, res) => {
    await connectDB();
    try {
        const user = await User.findById(req.user._id);
        const newKey = 'dv-' + crypto.randomBytes(16).toString('hex');
        user.personalApiKey = newKey;
        await user.save();
        res.json({ apiKey: newKey });
    } catch(e) { res.status(500).json({ message: e.message }); }
};

exports.updateSettings = async (req, res) => {
    await connectDB();
    const { font, sseoEnabled, sseoCodeNew } = req.body;
    try {
        const user = await User.findById(req.user._id);
        if(font) user.fontPreference = font;
        if(sseoEnabled !== undefined) user.sseoEnabled = sseoEnabled;
        if(sseoCodeNew) user.sseoCode = sseoCodeNew;
        await user.save();
        res.json({ success: true, user });
    } catch(e) { res.status(500).json({ message: e.message }); }
};

// UPLOAD AVATAR
exports.uploadAvatar = async (req, res) => {
    await connectDB();
    if (!req.file || !req.file.path) return res.status(400).json({ message: 'No file uploaded' });
    try {
        const user = await User.findById(req.user._id);
        user.avatarUrl = req.file.path;
        await user.save();
        res.json({ success: true, avatarUrl: user.avatarUrl });
    } catch (e) {
        res.status(500).json({ message: 'DB Error', error: e.message });
    }
};
