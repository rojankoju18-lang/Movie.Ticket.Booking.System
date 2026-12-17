const express = require('express');
const router = express.Router();
const { getMyBookings, createBooking } = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/mine', getMyBookings);
router.post('/', createBooking);

module.exports = router;
