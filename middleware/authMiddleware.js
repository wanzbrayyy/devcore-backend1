const jwt = require('jsonwebtoken');
const User = require('../models/user');
const connectDB = require('../config/db');

const protect = async (req, res, next) => {
  // Pastikan DB connect dulu sebelum cek user
  await connectDB();
  
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, 'DEVCORE_SECRET');
      
      const user = await User.findById(decoded.id).select('-password');
      if (!user) return res.status(401).json({ message: 'User not found' });

      // Cek Banned
      if (user.healthPoints <= 0 && user.role !== 'admin') {
          return res.status(403).json({ message: 'ACCOUNT_BANNED' });
      }

      req.user = user;
      next();
    } catch (error) {
      // Token Invalid/Expired -> Force Logout di Frontend
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    res.status(401).json({ message: 'No token provided' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') next();
  else res.status(403).json({ message: 'Admin access required' });
};

const demonOnly = (req, res, next) => {
  if (req.user && (req.user.role === 'demon' || req.user.role === 'admin')) next();
  else res.status(403).json({ message: 'DEMON ACCESS REQUIRED 💀' });
};

module.exports = { protect, adminOnly, demonOnly };
