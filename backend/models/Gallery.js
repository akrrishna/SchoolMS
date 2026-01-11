const mongoose = require('mongoose');

const GalleryImageSchema = new mongoose.Schema(
  {
    url: String,
    caption: String,
  },
  { _id: false }
);

const GallerySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, enum: ['events', 'infrastructure', 'sports', 'cultural'], required: true },
    images: [GalleryImageSchema],
    eventDate: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Gallery', GallerySchema);

