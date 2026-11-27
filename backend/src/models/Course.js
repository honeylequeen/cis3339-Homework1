const mongoose = require('mongoose');

// "cis   3339" -> "CIS 3339" so the same course can't be added twice with different spacing/case
const normalizeCourseId = (value) =>
  typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').toUpperCase() : value;

const courseSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: [true, 'Course ID is required'],
      unique: true,
      set: normalizeCourseId,
      match: [/^[A-Z]{2,5} ?\d{3,5}[A-Z]?$/, 'Course ID must look like "CIS 3339"'],
    },
    courseName: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      maxlength: [150, 'Course name must be 150 characters or fewer'],
    },
  },
  { timestamps: true, versionKey: false }
);

courseSchema.statics.normalizeCourseId = normalizeCourseId;

module.exports = mongoose.model('Course', courseSchema);
