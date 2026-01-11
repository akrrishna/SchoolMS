const express = require('express');
const Result = require('../models/Result');
const auth = require('../middleware/authMiddleware');
const { resultPdfUpload } = require('../middleware/upload');
const asyncHandler = require('../middleware/asyncHandler');
const { validateResult } = require('../middleware/validators');

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const items = await Result.find({}).sort({ createdAt: -1 });
    res.json(items);
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const item = await Result.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Not found' });
    res.json(item);
  })
);

router.post(
  '/',
  auth,
  resultPdfUpload.single('pdf'),
  validateResult,
  asyncHandler(async (req, res) => {
    const data = { ...req.body, postedBy: req.admin.id };
    if (req.file) data.pdfFile = `/uploads/results/${req.file.filename}`;
    const created = await Result.create(data);
    res.status(201).json(created);
  })
);

router.put(
  '/:id',
  auth,
  resultPdfUpload.single('pdf'),
  validateResult,
  asyncHandler(async (req, res) => {
    const update = { ...req.body };
    if (req.file) update.pdfFile = `/uploads/results/${req.file.filename}`;
    const updated = await Result.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!updated) return res.status(404).json({ message: 'Not found' });
    res.json(updated);
  })
);

router.delete(
  '/:id',
  auth,
  asyncHandler(async (req, res) => {
    const deleted = await Result.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  })
);

module.exports = router;

