const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const controller = require('../controllers/bountyController');
const { upload } = require('../utils/cloudinaryConfig');

router.use(protect);
router.post('/create', upload.single('image'), controller.createBounty);
router.get('/list', controller.getBounties);
router.get('/:id', controller.getBountyDetail);
router.post('/submit', controller.submitSolution);
router.post('/accept', controller.acceptSolution);
router.delete('/:id', controller.deleteBounty); // Route Delete Baru

module.exports = router;
