const express = require('express');
const Event = require('../models/Event');
const auth = require('../middleware/authMiddleware');
const { imageUpload } = require('../middleware/upload');
const asyncHandler = require('../middleware/asyncHandler');
const { validateEvent } = require('../middleware/validators');

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const items = await Event.find({}).sort({ eventDate: -1 });
    res.json(items);
  })
);

// Public: get one
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const item = await Event.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  })
);

router.post(
  '/',
  auth,
  imageUpload.array('images', 5),
  validateEvent,
  asyncHandler(async (req, res) => {
    const data = { ...req.body, postedBy: req.admin.id };
    if (req.files && req.files.length) {
      data.images = req.files.map((f) => `/uploads/gallery/${f.filename}`);
    }
    const created = await Event.create(data);
    res.status(201).json(created);
  })
);

router.put(
  '/:id',
  auth,
  imageUpload.array('images', 5),
  validateEvent,
  asyncHandler(async (req, res) => {
    const update = { ...req.body };
    if (req.files && req.files.length) {
      update.images = req.files.map((f) => `/uploads/gallery/${f.filename}`);
    }
    const updated = await Event.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json(updated);
  })
);

router.delete(
  '/:id',
  auth,
  asyncHandler(async (req, res) => {
    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  })
);

module.exports = router;

