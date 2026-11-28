const express = require('express');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { normalizeCourseId } = require('../models/Course');
const { clean, missingFields } = require('../utils/input');

const router = express.Router();

// GET /api/enrollments?courseId=CIS%203339 -> the course and the students enrolled in it
router.get('/', async (req, res) => {
  const courseId = normalizeCourseId(clean(req.query.courseId));
  if (!courseId) {
    return res.status(400).json({ error: 'courseId query parameter is required' });
  }

  const course = await Course.findOne({ courseId });
  if (!course) {
    return res.status(404).json({ error: `Course ${courseId} not found` });
  }

  const enrollments = await Enrollment.find({ course: course._id }).populate('student');
  const students = enrollments
    .map((enrollment) => enrollment.student)
    .filter(Boolean) // skip any enrollment whose student no longer exists
    .sort((a, b) => a.name.localeCompare(b.name));

  res.json({ course, students });
});

// POST /api/enrollments  { studentId, courseId }
router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const values = {
    studentId: clean(body.studentId),
    courseId: normalizeCourseId(clean(body.courseId)),
  };

  const missing = missingFields(values, { studentId: 'student', courseId: 'course' });
  if (missing.length) {
    return res.status(400).json({ error: `Please select a ${missing.join(' and a ')}` });
  }

  // Enrollments may only reference records that actually exist.
  const [student, course] = await Promise.all([
    Student.findOne({ studentId: values.studentId }),
    Course.findOne({ courseId: values.courseId }),
  ]);
  if (!student) {
    return res.status(404).json({ error: `Student with ID ${values.studentId} not found` });
  }
  if (!course) {
    return res.status(404).json({ error: `Course ${values.courseId} not found` });
  }

  if (await Enrollment.exists({ student: student._id, course: course._id })) {
    return res
      .status(409)
      .json({ error: `${student.name} (${student.studentId}) is already enrolled in ${course.courseId}` });
  }

  const enrollment = await Enrollment.create({ student: student._id, course: course._id });
  res.status(201).json({
    message: `${student.name} enrolled in ${course.courseId} successfully`,
    enrollment: { _id: enrollment._id, student, course },
  });
});

module.exports = router;
