const express = require('express');
const { Course, Enrollment } = require('../models');

const router = express.Router();

// GET /api/courses  — list all courses
router.get('/', async (req, res) => {
  const courses = await Course.find().sort({ courseId: 1 });
  res.json(courses);
});

// GET /api/courses/:courseId
router.get('/:courseId', async (req, res) => {
  const course = await Course.findOne({ courseId: Course.normalizeCourseId(req.params.courseId) });
  if (!course) return res.status(404).json({ error: 'Course not found' });
  res.json(course);
});

// GET /api/courses/:courseId/students  — roster of students enrolled in this course
router.get('/:courseId/students', async (req, res) => {
  const course = await Course.findOne({ courseId: Course.normalizeCourseId(req.params.courseId) });
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const enrollments = await Enrollment.find({ course: course._id }).populate('student');
  const students = enrollments
    .map((e) => e.student)
    .filter(Boolean)
    .sort((a, b) => a.name.localeCompare(b.name));
  res.json(students);
});

// POST /api/courses  { courseId, courseName }
router.post('/', async (req, res) => {
  const { courseId, courseName } = req.body || {};
  const data = {
    courseId: Course.normalizeCourseId(courseId?.toString()),
    courseName: courseName?.toString().trim(),
  };

  const missing = Object.entries(data).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) {
    return res.status(400).json({ error: `Missing required field(s): ${missing.join(', ')}` });
  }

  if (await Course.exists({ courseId: data.courseId })) {
    return res.status(409).json({ error: `A course with ID ${data.courseId} already exists` });
  }

  const course = await Course.create(data);
  res.status(201).json({ message: 'Course added successfully', course });
});

// DELETE /api/courses/:courseId  — also removes the course's enrollments
router.delete('/:courseId', async (req, res) => {
  const course = await Course.findOne({ courseId: Course.normalizeCourseId(req.params.courseId) });
  if (!course) return res.status(404).json({ error: 'Course not found' });

  const { deletedCount } = await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();

  res.json({
    message: `Course deleted successfully (${deletedCount} enrollment(s) removed)`,
    course,
    enrollmentsRemoved: deletedCount,
  });
});

module.exports = router;
