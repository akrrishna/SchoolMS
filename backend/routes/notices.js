const express = require('express');
const Notice = require('../models/Notice');
const auth = require('../middleware/authMiddleware');
const { pdfUpload } = require('../middleware/upload');
const asyncHandler = require('../middleware/asyncHandler');
const { validateNotice } = require('../middleware/validators');

const router = express.Router();

// Public: list all
router.get(
  '/',
  asyncHandler(async (_req, res) => {
  const items = await Notice.find({}).sort({ createdAt: -1 });
  res.json(items);
  })
);

// Public: get one
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
  const item = await Notice.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Not found' });
  res.json(item);
  })
);

// Protected: create
router.post(
  '/',
  auth,
  pdfUpload.single('pdf'),
  validateNotice,
  asyncHandler(async (req, res) => {
    const data = { ...req.body, postedBy: req.admin.id };
    if (req.file) data.pdfFile = `/uploads/notices/${req.file.filename}`;
    const created = await Notice.create(data);
    res.status(201).json(created);
  })
);

// Protected: update
router.put(
  '/:id',
  auth,
  pdfUpload.single('pdf'),
  validateNotice,
  asyncHandler(async (req, res) => {
    const update = { ...req.body };
    if (req.file) update.pdfFile = `/uploads/notices/${req.file.filename}`;
    const updated = await Notice.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json(updated);
  })
);

// Protected: delete
router.delete(
  '/:id',
  auth,
  asyncHandler(async (req, res) => {
    const deleted = await Notice.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  })
);

module.exports = router;

