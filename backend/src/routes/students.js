const express = require('express');
const { Student, Enrollment } = require('../models');

const router = express.Router();

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/students?search=john  — list all, or search by name (partial) or exact ID
router.get('/', async (req, res) => {
  const search = (req.query.search || '').trim();
  const filter = search
    ? {
        $or: [
          { name: { $regex: escapeRegex(search), $options: 'i' } },
          { studentId: search },
        ],
      }
    : {};
  const students = await Student.find(filter).sort({ name: 1 });
  res.json(students);
});

// GET /api/students/:studentId
router.get('/:studentId', async (req, res) => {
  const student = await Student.findOne({ studentId: req.params.studentId });
  if (!student) return res.status(404).json({ error: 'Student not found' });
  res.json(student);
});

// POST /api/students  { name, studentId, phone, zip }
router.post('/', async (req, res) => {
  const { name, studentId, phone, zip } = req.body || {};
  const data = {
    name: name?.toString().trim(),
    studentId: studentId?.toString().trim(),
    phone: phone?.toString().trim(),
    zip: zip?.toString().trim(),
  };

  const missing = Object.entries(data).filter(([, v]) => !v).map(([k]) => k);
  if (missing.length) {
    return res.status(400).json({ error: `Missing required field(s): ${missing.join(', ')}` });
  }

  if (await Student.exists({ studentId: data.studentId })) {
    return res.status(409).json({ error: `A student with ID ${data.studentId} already exists` });
  }

  const student = await Student.create(data);
  res.status(201).json({ message: 'Student added successfully', student });
});

// GET /api/students/:studentId/courses  — courses this student is enrolled in
router.get('/:studentId/courses', async (req, res) => {
  const student = await Student.findOne({ studentId: req.params.studentId });
  if (!student) return res.status(404).json({ error: 'Student not found' });

  const enrollments = await Enrollment.find({ student: student._id }).populate('course');
  res.json(enrollments.map((e) => e.course).filter(Boolean));
});

// DELETE /api/students/:studentId  — also removes the student's enrollments
router.delete('/:studentId', async (req, res) => {
  const student = await Student.findOne({ studentId: req.params.studentId });
  if (!student) return res.status(404).json({ error: 'Student not found' });

  const { deletedCount } = await Enrollment.deleteMany({ student: student._id });
  await student.deleteOne();

  res.json({
    message: `Student deleted successfully (${deletedCount} enrollment(s) removed)`,
    student,
    enrollmentsRemoved: deletedCount,
  });
});

module.exports = router;
