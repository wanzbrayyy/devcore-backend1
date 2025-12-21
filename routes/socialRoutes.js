const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const controller = require('../controllers/socialController');
const { upload } = require('../utils/cloudinaryConfig');

router.use(protect);

// Feed
router.get('/feed', controller.getFeed);
router.get('/posts/:userId', controller.getUserPosts);
router.post('/post', upload.single('media'), controller.createPost);
router.post('/upvote', controller.toggleUpvote);
router.post('/inject', controller.injectComment);

// Story
router.get('/stories', controller.getStories);
router.post('/story', upload.single('media'), controller.createStory);

// Network
router.post('/connect', controller.toggleConnect);

module.exports = router;
