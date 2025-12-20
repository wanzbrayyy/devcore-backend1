const express = require('express');
const router = express.Router();
const { 
    loginUser, registerUser, getMe, changePassword, 
    generateUserApiKey, updateSettings, uploadAvatar 
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Import Upload dari Config Cloudinary
const { upload } = require('../utils/cloudinaryConfig');

router.post('/login', loginUser);
router.post('/register', registerUser);
router.get('/me', protect, getMe);
router.post('/change-password', protect, changePassword);
router.post('/generate-key', protect, generateUserApiKey);
router.post('/settings', protect, updateSettings);

// Route Upload Avatar (Menggunakan middleware 'upload' dari Cloudinary)
router.post('/avatar', protect, upload.single('image'), uploadAvatar);

module.exports = router;
