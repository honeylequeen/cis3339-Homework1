const express = require('express');
const mongoose = require('mongoose');
const { Student, Course, Enrollment } = require('../models');

const router = express.Router();

// GET /api/enrollments  — every enrollment with student and course details
router.get('/', async (req, res) => {
  const enrollments = await Enrollment.find()
    .populate('student')
    .populate('course')
    .sort({ createdAt: -1 });
  res.json(enrollments.filter((e) => e.student && e.course));
});

// POST /api/enrollments  { studentId, courseId }  (the human-readable IDs, e.g. "1001", "CIS 3339")
router.post('/', async (req, res) => {
  const studentId = req.body?.studentId?.toString().trim();
  const courseId = Course.normalizeCourseId(req.body?.courseId?.toString());

  if (!studentId || !courseId) {
    return res.status(400).json({ error: 'Both studentId and courseId are required' });
  }

  // Referential integrity: both sides must already exist.
  const [student, course] = await Promise.all([
    Student.findOne({ studentId }),
    Course.findOne({ courseId }),
  ]);
  if (!student) return res.status(404).json({ error: `Student ${studentId} does not exist` });
  if (!course) return res.status(404).json({ error: `Course ${courseId} does not exist` });

  if (await Enrollment.exists({ student: student._id, course: course._id })) {
    return res
      .status(409)
      .json({ error: `${student.name} is already enrolled in ${course.courseId}` });
  }

  const enrollment = await Enrollment.create({ student: student._id, course: course._id });
  await enrollment.populate(['student', 'course']);
  res.status(201).json({
    message: `${student.name} enrolled in ${course.courseId}`,
    enrollment,
  });
});

// DELETE /api/enrollments/:id  — drop a single enrollment
router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid enrollment id' });
  }
  const enrollment = await Enrollment.findByIdAndDelete(req.params.id);
  if (!enrollment) return res.status(404).json({ error: 'Enrollment not found' });
  res.json({ message: 'Enrollment removed', enrollment });
});

module.exports = router;
