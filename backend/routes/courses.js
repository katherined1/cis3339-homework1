const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { normalizeCourseId } = require('../models/Course');
const { clean, missingFields } = require('../utils/input');

const router = express.Router();

// GET /api/courses -> all courses (sorted by course ID)
router.get('/', async (req, res) => {
  const courses = await Course.find().sort({ courseId: 1 });
  res.json(courses);
});

// POST /api/courses  { courseId, name }
router.post('/', async (req, res) => {
  const body = req.body ?? {};
  const values = {
    courseId: normalizeCourseId(clean(body.courseId)),
    name: clean(body.name),
  };

  const missing = missingFields(values, { courseId: 'course ID', name: 'course name' });
  if (missing.length) {
    return res.status(400).json({ error: `Missing required field(s): ${missing.join(', ')}` });
  }

  if (await Course.exists({ courseId: values.courseId })) {
    return res.status(409).json({ error: `Course ${values.courseId} already exists` });
  }

  const course = await Course.create(values);
  res.status(201).json({ message: `Course ${course.courseId} added successfully`, course });
});

// DELETE /api/courses/:courseId  -> deletes the course AND all of its enrollments
router.delete('/:courseId', async (req, res) => {
  const courseId = normalizeCourseId(clean(req.params.courseId));
  const course = await Course.findOne({ courseId });
  if (!course) {
    return res.status(404).json({ error: `Course ${courseId} not found` });
  }

  const { deletedCount } = await Enrollment.deleteMany({ course: course._id });
  await course.deleteOne();

  res.json({
    message: `Course ${course.courseId} deleted. ${deletedCount} enrollment(s) removed.`,
    course,
    enrollmentsRemoved: deletedCount,
  });
});

module.exports = router;
