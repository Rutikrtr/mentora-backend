const router = require('express').Router();
const { createSession, joinSession } = require('../controllers/session.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.post('/',           protect, authorize('mentor'), createSession);
router.post('/:id/join',   protect, authorize('parent'), joinSession);   // bonus

module.exports = router;