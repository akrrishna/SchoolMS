const mongoose = require('mongoose');

const TopperSchema = new mongoose.Schema(
  {
    name: String,
    gpa: Number,
    photo: String,
  },
  { _id: false }
);

const ResultSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    examType: { type: String, enum: ['SEE', '+2', 'Internal'], required: true },
    year: { type: String, required: true },
    program: { type: String, required: true },
    statistics: {
      totalStudents: Number,
      passed: Number,
      passPercentage: Number,
      distinctions: Number,
      firstDivision: Number,
    },
    toppers: [TopperSchema],
    pdfFile: { type: String },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Result', ResultSchema);

