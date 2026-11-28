const mongoose = require('mongoose');

// "cis   3339 " -> "CIS 3339" so the same course can't be added twice with different spacing/case
function normalizeCourseId(value) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().toUpperCase() : value;
}

const courseSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: [true, 'Course ID is required'],
      unique: true, // creates a unique index -> rejects duplicate course IDs
      set: normalizeCourseId,
      maxlength: [20, 'Course ID must be 20 characters or fewer'],
    },
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      maxlength: [150, 'Course name must be 150 characters or fewer'],
    },
  },
  {
    timestamps: true,
    toJSON: { versionKey: false },
  }
);

const Course = mongoose.model('Course', courseSchema);

module.exports = Course;
module.exports.normalizeCourseId = normalizeCourseId;
