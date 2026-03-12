const router = require('express').Router();
const { createLesson } = require('../controllers/lesson.controller');
const { getSessionsByLesson } = require('../controllers/session.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

router.post('/', protect, authorize('mentor'), createLesson);
router.get('/:id/sessions', protect, getSessionsByLesson);

module.exports = router;