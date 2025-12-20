const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const controller = require('../controllers/marketController');

router.get('/seed', controller.seedItems);
router.get('/', protect, controller.getItems);
router.post('/buy', protect, controller.buyItem);

module.exports = router;
