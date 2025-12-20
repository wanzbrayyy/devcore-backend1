const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/authMiddleware');
const controller = require('../controllers/clanController');

// Multer Config
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'public/uploads/clans'),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `clan-${req.user.clan}-${Date.now()}${ext}`);
    }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

router.use(protect);
router.post('/create', controller.createClan);
router.post('/join', controller.joinClan);
router.post('/leave', controller.leaveClan); // Route Baru
router.post('/update', upload.single('image'), controller.updateClan); // Support Upload
router.get('/my', controller.getMyClan);
router.get('/list', controller.listClans);
router.get('/chat', controller.getMessages);
router.post('/chat', controller.sendMessage);
router.post('/attack', controller.attackClan);

module.exports = router;
