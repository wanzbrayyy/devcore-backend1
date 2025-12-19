const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const controller = require('../controllers/adminController');

router.get('/users', protect, adminOnly, controller.getUsers);
router.post('/approve', protect, adminOnly, controller.toggleApproval);
router.post('/role', protect, adminOnly, controller.updateUserRole);
router.post('/update-user', protect, adminOnly, controller.updateUserDetail); // Route Baru

router.get('/config', protect, adminOnly, controller.getConfig);
router.post('/maintenance', protect, adminOnly, controller.updateMaintenance);

router.post('/apikey', protect, adminOnly, controller.addApiKey);
router.delete('/apikey/:id', protect, adminOnly, controller.deleteApiKey);

router.post('/quotes', protect, adminOnly, controller.addQuote);
router.get('/quotes', controller.getQuotes);
router.delete('/quotes/:id', protect, adminOnly, controller.deleteQuote);

module.exports = router;
