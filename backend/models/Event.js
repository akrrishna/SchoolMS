const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    eventDate: { type: String, required: true },
    eventType: { type: String, enum: ['sports', 'cultural', 'academic', 'other'], required: true },
    venue: { type: String },
    images: [{ type: String }],
    isUpcoming: { type: Boolean, default: true },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', EventSchema);

