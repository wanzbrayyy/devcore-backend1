const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const controller = require('../controllers/notificationController');

router.use(protect);
router.get('/', controller.getNotifications);
router.post('/read', controller.readAll);

module.exports = router;
