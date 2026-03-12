const Lesson = require('../models/Lesson.model');

// POST /lessons
const createLesson = async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title) return res.status(400).json({ message: 'Lesson title is required' });

    const lesson = await Lesson.create({ title, description, mentorId: req.user._id });
    res.status(201).json(lesson);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createLesson };