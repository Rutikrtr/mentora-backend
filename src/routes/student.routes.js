const router = require('express').Router();

const Student = require('../models/Student.model');
const jwt = require('jsonwebtoken');
const User = require('../models/User.model');

// Inline protect + authorize to eliminate any import issues
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer '))
    return res.status(401).json({ message: 'No token provided' });
  try {
    const decoded = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'User not found' });
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const parentOnly = (req, res, next) => {
  if (req.user.role !== 'parent')
    return res.status(403).json({ message: 'Access denied: parents only' });
  next();
};

// POST /students
router.post('/', protect, parentOnly, async (req, res) => {
  try {
    const { name, age } = req.body;
    if (!name) return res.status(400).json({ message: 'Student name is required' });
    const student = await Student.create({ name, age, parentId: req.user._id });
    res.status(201).json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /students
router.get('/', protect, parentOnly, async (req, res) => {
  try {
    const students = await Student.find({ parentId: req.user._id });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;