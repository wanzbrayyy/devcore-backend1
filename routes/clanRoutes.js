const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const controller = require('../controllers/clanController');

// IMPORT MULTER CLOUDINARY
const { upload } = require('../utils/cloudinaryConfig');

router.use(protect);
router.post('/create', controller.createClan);
router.post('/join', controller.joinClan);
router.post('/leave', controller.leaveClan);

// Gunakan 'upload' dari config
router.post('/update', upload.single('image'), controller.updateClan);

router.get('/my', controller.getMyClan);
router.get('/list', controller.listClans);
router.get('/chat', controller.getMessages);
router.post('/chat', controller.sendMessage);
router.post('/attack', controller.attackClan);

module.exports = router;
