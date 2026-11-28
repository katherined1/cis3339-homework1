const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name must be 100 characters or fewer'],
    },
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      trim: true,
      unique: true, // creates a unique index -> rejects duplicate student IDs
      match: [/^\d{1,10}$/, 'Student ID must be 1-10 digits'],
    },
    phone: {
      type: String,
      required: [true, 'Phone is required'],
      trim: true,
      match: [/^[0-9()+\-.\s]{7,20}$/, 'Phone must be 7-20 characters (digits, spaces, dashes, parentheses)'],
    },
    zip: {
      type: String,
      required: [true, 'ZIP code is required'],
      trim: true,
      match: [/^\d{5}(-\d{4})?$/, 'ZIP code must be 5 digits (or ZIP+4, e.g. 77004-1234)'],
    },
  },
  {
    timestamps: true,
    toJSON: { versionKey: false },
  }
);

module.exports = mongoose.model('Student', studentSchema);
