const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/authMiddleware');
const controller = require('../controllers/gameController');

// SETUP MULTER UNTUK CHAT
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads/chat');
    },
    filename: (req, file, cb) => {
        // Nama file: timestamp-random.ext
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// Filter File (Allow GIF, PNG, JPG, WEBP)
const upload = multer({ 
    storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // Max 10MB (buat GIF)
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|gif|webp/;
        const mimetype = filetypes.test(file.mimetype);
        if (mimetype) return cb(null, true);
        cb(new Error('Only images/gifs allowed!'));
    }
});

router.use(protect);

router.get('/leaderboard', controller.getLeaderboard);
router.get('/chat', controller.getGlobalMessages);
router.post('/chat', controller.sendGlobalMessage);
router.post('/daily', controller.claimDaily);
router.post('/status', controller.updateStatus);

// ROUTE UPLOAD MEDIA
router.post('/upload', upload.single('media'), controller.uploadChatMedia);

module.exports = router;
