const mongoose = require('mongoose');

const FacultySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    designation: { type: String, required: true },
    department: { type: String, required: true },
    qualification: { type: String },
    subjects: [{ type: String }],
    experience: { type: String },
    email: { type: String },
    phone: { type: String },
    photo: { type: String },
    joinDate: { type: String },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Faculty', FacultySchema);

