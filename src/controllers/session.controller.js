const Session = require('../models/Session.model');
const Lesson  = require('../models/Lesson.model');
const Booking = require('../models/Booking.model');

// POST /sessions
const createSession = async (req, res) => {
  try {
    const { lessonId, date, topic, summary } = req.body;
    if (!lessonId || !date || !topic)
      return res.status(400).json({ message: 'lessonId, date, and topic are required' });

    // Only mentor who owns the lesson can create sessions
    const lesson = await Lesson.findOne({ _id: lessonId, mentorId: req.user._id });
    if (!lesson) return res.status(403).json({ message: 'Lesson not found or not yours' });

    const session = await Session.create({ lessonId, date, topic, summary });
    res.status(201).json(session);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /lessons/:id/sessions
const getSessionsByLesson = async (req, res) => {
  try {
    const sessions = await Session.find({ lessonId: req.params.id }).sort({ date: 1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// BONUS: POST /sessions/:id/join  — student joins a session
const joinSession = async (req, res) => {
  try {
    const { studentId } = req.body;
    if (!studentId) return res.status(400).json({ message: 'studentId is required' });

    const session = await Session.findById(req.params.id);
    if (!session) return res.status(404).json({ message: 'Session not found' });

    // Check student is booked for this lesson
    const booking = await Booking.findOne({ studentId, lessonId: session.lessonId });
    if (!booking) return res.status(403).json({ message: 'Student is not booked for this lesson' });

    if (session.attendees.includes(studentId))
      return res.status(409).json({ message: 'Student already joined this session' });

    session.attendees.push(studentId);
    await session.save();
    res.json({ message: 'Student joined session', session });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createSession, getSessionsByLesson, joinSession };