const express = require('express');
const router = express.Router();
const controller = require('../controllers/githubController');
const { protect } = require('../middleware/authMiddleware');

// Public route for OAuth callback (karena dipanggil GitHub)
router.get('/auth', controller.auth);
router.get('/callback', controller.callback);

// Protected Routes
router.get('/repos', protect, controller.listRepos);
router.post('/content', protect, controller.getRepoContent);
router.post('/raw', protect, controller.getFileRaw);

module.exports = router;
