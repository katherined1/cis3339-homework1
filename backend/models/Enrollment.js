const mongoose = require('mongoose');

// An enrollment links one existing student to one existing course.
const enrollmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student is required'],
    },
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course is required'],
      index: true, // fast "list students in a course" lookups
    },
  },
  {
    timestamps: true,
    toJSON: { versionKey: false },
  }
);

// The same student can only be enrolled in the same course once.
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.model('Enrollment', enrollmentSchema);
