const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
  getStats,
  releaseMovie,
  unreleaseMovie,
  getBookings,
  cancelBooking,
  getUsers,
  updateUserRole,
  deleteUser,
} = require('../controllers/adminController');

// RBAC: every route in this file needs a signed-in admin
router.use(protect, authorize('admin'));

router.get('/stats', getStats);

router.patch('/movies/:id/release', releaseMovie);
router.patch('/movies/:id/unrelease', unreleaseMovie);

router.get('/bookings', getBookings);
router.delete('/bookings/:id', cancelBooking);

router.get('/users', getUsers);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);

module.exports = router;