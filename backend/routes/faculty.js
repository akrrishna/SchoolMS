const express = require('express');
const Faculty = require('../models/Faculty');
const auth = require('../middleware/authMiddleware');
const { facultyPhotoUpload } = require('../middleware/upload');
const asyncHandler = require('../middleware/asyncHandler');
const { validateFaculty } = require('../middleware/validators');

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    // For public API, only show active faculty
    // For admin, they can access all via direct ID or we can add a query param
    const items = await Faculty.find({}).sort({ displayOrder: 1, createdAt: -1 });
    res.json(items);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const item = await Faculty.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  })
);

router.post(
  '/',
  auth,
  facultyPhotoUpload.single('photo'),
  validateFaculty,
  asyncHandler(async (req, res) => {
    const data = { ...req.body };
    if (req.file) {
      data.photo = `/uploads/faculty/${req.file.filename}`;
    }
    const created = await Faculty.create(data);
    res.status(201).json(created);
  })
);

router.put(
  '/:id',
  auth,
  facultyPhotoUpload.single('photo'),
  validateFaculty,
  asyncHandler(async (req, res) => {
    const update = { ...req.body };
    if (req.file) {
      update.photo = `/uploads/faculty/${req.file.filename}`;
    }
    const updated = await Faculty.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json(updated);
  })
);

router.delete(
  '/:id',
  auth,
  asyncHandler(async (req, res) => {
    const deleted = await Faculty.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  })
);

module.exports = router;

