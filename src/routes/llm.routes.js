const router = require('express').Router();
const { summarize } = require('../controllers/llm.controller');

// POST /llm/summarize
router.post('/summarize', summarize);

module.exports = router;