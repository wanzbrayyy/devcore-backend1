const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const controller = require('../controllers/gameController');

// IMPORT MULTER CLOUDINARY
const { upload } = require('../utils/cloudinaryConfig');

router.use(protect);

router.get('/leaderboard', controller.getLeaderboard);
router.get('/chat', controller.getGlobalMessages);
router.post('/chat', controller.sendGlobalMessage);
router.post('/daily', controller.claimDaily);
router.post('/status', controller.updateStatus);

// Gunakan 'upload' dari config
router.post('/upload', upload.single('media'), controller.uploadChatMedia);

module.exports = router;
