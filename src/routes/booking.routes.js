const router = require('express').Router();
const { createBooking } = require('../controllers/booking.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.post('/', protect, authorize('parent'), createBooking);

module.exports = router;