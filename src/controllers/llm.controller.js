const { summarizeText } = require('../services/llm.service');

const MIN_CHARS   = 50;
const MAX_CHARS   = 10000;
const RATE_WINDOW = 60 * 1000; // 1 minute in ms
const RATE_LIMIT  = 10;        // max requests per IP per minute

// In-memory rate limit store: { ip -> { count, windowStart } }
const rateLimitStore = new Map();

const checkRateLimit = (ip) => {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);

  if (!entry || now - entry.windowStart > RATE_WINDOW) {
    rateLimitStore.set(ip, { count: 1, windowStart: now });
    return true;
  }

  if (entry.count >= RATE_LIMIT) return false;

  entry.count += 1;
  return true;
};

// POST /llm/summarize
const summarize = async (req, res) => {
  // Rate limiting
  const ip = req.ip || req.socket.remoteAddress;
  if (!checkRateLimit(ip)) {
    return res.status(429).json({
      message: `Rate limit exceeded. Max ${RATE_LIMIT} requests per minute.`,
    });
  }

  const { text } = req.body;

  // Input validation
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return res.status(400).json({ message: '"text" field is required and must be a non-empty string.' });
  }

  const trimmed = text.trim();

  if (trimmed.length < MIN_CHARS) {
    return res.status(400).json({
      message: `Text is too short. Minimum ${MIN_CHARS} characters required (got ${trimmed.length}).`,
    });
  }

  if (trimmed.length > MAX_CHARS) {
    return res.status(413).json({
      message: `Text is too large. Maximum ${MAX_CHARS} characters allowed (got ${trimmed.length}).`,
    });
  }

  // LLM call
  try {
    const result = await summarizeText(trimmed);
    return res.status(200).json(result);
  } catch (err) {
    console.error('[LLM Error]', err.message);
    return res.status(502).json({
      message: 'Failed to get summary from LLM.',
      error: err.message,
    });
  }
};

module.exports = { summarize };