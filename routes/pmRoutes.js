const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const controller = require('../controllers/pmController');

router.use(protect);
router.get('/conversations', controller.getConversations);
router.get('/:targetId', controller.getMessages);
router.post('/send', controller.sendMessage);

module.exports = router;
