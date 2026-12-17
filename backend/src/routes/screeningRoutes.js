const express = require('express');
const router = express.Router();
const {
  getScreenings,
  getAdminScreenings,
  createScreening,
  deleteScreening,
} = require('../controllers/screeningController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', getScreenings);
router.get('/admin', protect, authorize('admin'), getAdminScreenings);
router.post('/', protect, authorize('admin'), createScreening);
router.delete('/:id', protect, authorize('admin'), deleteScreening);

module.exports = router;
