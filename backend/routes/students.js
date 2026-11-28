const express = require('express');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const { clean, missingFields, escapeRegex } = require('../utils/input');

const router = express.Router();

// GET /api/students            -> all students (sorted by name)
// GET /api/students?name=jo    -> students whose name contains "jo" (case-insensitive)
router.get('/', async (req, res) => {
  const name = clean(req.query.name);
  const filter = name ? { name: { $regex: escapeRegex(name), $options: 'i' } } : {};
  const students = await Student.find(filter).sort({ name: 1, studentId: 1 });
  res.json(students);
});

// POST /api/students  { name, studentId, phone, zip }
router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const values = {
    name: clean(body.name),
    studentId: clean(body.studentId),
    phone: clean(body.phone),
    zip: clean(body.zip),
  };

  const missing = missingFields(values, {
    name: 'name',
    studentId: 'student ID',
    phone: 'phone',
    zip: 'ZIP code',
  });
  if (missing.length) {
    return res.status(400).json({ error: `Missing required field(s): ${missing.join(', ')}` });
  }

  if (await Student.exists({ studentId: values.studentId })) {
    return res.status(409).json({ error: `A student with ID ${values.studentId} already exists` });
  }

  // Schema validation errors and duplicate-key races are handled by the error middleware.
  const student = await Student.create(values);
  res.status(201).json({ message: `Student ${student.name} added successfully`, student });
});

// DELETE /api/students/:studentId  -> deletes the student AND all of their enrollments
router.delete('/:studentId', async (req, res) => {
  const studentId = clean(req.params.studentId);
  const student = await Student.findOne({ studentId });
  if (!student) {
    return res.status(404).json({ error: `Student with ID ${studentId} not found` });
  }

  const { deletedCount } = await Enrollment.deleteMany({ student: student._id });
  await student.deleteOne();

  res.json({
    message: `Student ${student.name} deleted. ${deletedCount} enrollment(s) removed.`,
    student,
    enrollmentsRemoved: deletedCount,
  });
});

module.exports = router;
