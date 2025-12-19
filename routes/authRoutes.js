const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { 
    loginUser, registerUser, getMe, changePassword, 
    generateUserApiKey, updateSettings, uploadAvatar 
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// KONFIGURASI MULTER (Storage Engine)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads/avatars');
    },
    filename: (req, file, cb) => {
        // Nama file unik: userid-timestamp.ext
        const ext = path.extname(file.originalname);
        cb(null, `${req.user._id}-${Date.now()}${ext}`);
    }
});
const upload = multer({ 
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // Max 5MB
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|gif/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) return cb(null, true);
        cb(new Error('Only images allowed!'));
    }
});

router.post('/login', loginUser);
router.post('/register', registerUser);
router.get('/me', protect, getMe);
router.post('/change-password', protect, changePassword);
router.post('/generate-key', protect, generateUserApiKey);
router.post('/settings', protect, updateSettings);

// ROUTE BARU UPLOAD AVATAR
router.post('/avatar', protect, upload.single('image'), uploadAvatar);

module.exports = router;
