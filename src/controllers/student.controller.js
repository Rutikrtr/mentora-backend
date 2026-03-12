const Student = require('../models/Student.model');

// POST /students
const createStudent = async (req, res) => {
  try {
    const { name, age } = req.body;
    if (!name) return res.status(400).json({ message: 'Student name is required' });

    const student = await Student.create({ name, age, parentId: req.user._id });
    res.status(201).json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /students  (only parent's own students)
const getStudents = async (req, res) => {
  try {
    const students = await Student.find({ parentId: req.user._id });
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createStudent, getStudents };