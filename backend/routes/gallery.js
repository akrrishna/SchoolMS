const express = require('express');
const Gallery = require('../models/Gallery');
const auth = require('../middleware/authMiddleware');
const { imageUpload } = require('../middleware/upload');
const asyncHandler = require('../middleware/asyncHandler');
const { validateGallery } = require('../middleware/validators');

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const items = await Gallery.find({}).sort({ createdAt: -1 });
    res.json(items);
  })
);

// Public: get one
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const item = await Gallery.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  })
);

router.post(
  '/',
  auth,
  imageUpload.array('images', 8),
  validateGallery,
  asyncHandler(async (req, res) => {
    const data = { ...req.body };
    if (req.files && req.files.length) {
      data.images = req.files.map((f) => ({ url: `/uploads/gallery/${f.filename}` }));
    }
    const created = await Gallery.create(data);
    res.status(201).json(created);
  })
);

// Protected: update
router.put(
  '/:id',
  auth,
  imageUpload.array('images', 8),
  validateGallery,
  asyncHandler(async (req, res) => {
    const update = { ...req.body };
    if (req.files && req.files.length) {
      update.images = req.files.map((f) => ({ url: `/uploads/gallery/${f.filename}` }));
    }
    const updated = await Gallery.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json(updated);
  })
);

router.delete(
  '/:id',
  auth,
  asyncHandler(async (req, res) => {
    const deleted = await Gallery.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  })
);

module.exports = router;

