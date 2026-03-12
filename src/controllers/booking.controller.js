const Booking = require('../models/Booking.model');
const Student = require('../models/Student.model');
const Lesson  = require('../models/Lesson.model');

// POST /bookings
const createBooking = async (req, res) => {
  try {
    const { studentId, lessonId } = req.body;
    if (!studentId || !lessonId)
      return res.status(400).json({ message: 'studentId and lessonId are required' });

    // Verify student belongs to this parent
    const student = await Student.findOne({ _id: studentId, parentId: req.user._id });
    if (!student) return res.status(403).json({ message: 'Student not found or not yours' });

    // Verify lesson exists
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) return res.status(404).json({ message: 'Lesson not found' });

    const booking = await Booking.create({ studentId, lessonId, bookedBy: req.user._id });
    res.status(201).json(booking);
  } catch (err) {
    if (err.code === 11000)
      return res.status(409).json({ message: 'Student is already booked for this lesson' });
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createBooking };