const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/authMiddleware');
const controller = require('../controllers/gameController');

// Multer Config
const { upload } = require('../utils/cloudinaryConfig');

router.use(protect);

router.get('/leaderboard', controller.getLeaderboard);
router.get('/chat', controller.getGlobalMessages);
router.post('/chat', controller.sendGlobalMessage);
router.post('/daily', controller.claimDaily);
router.post('/status', controller.updateStatus);
router.post('/upload', upload.single('media'), controller.uploadChatMedia);

// Route Baru: Get User Profile by Username
router.get('/profile/:username', controller.getUserPublicProfile);

module.exports = router;
