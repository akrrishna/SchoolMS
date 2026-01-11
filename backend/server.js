require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./config/database');
const asyncHandler = require('./middleware/asyncHandler');

// Connect to MongoDB
connectDB().catch((err) => {
  console.error('Mongo connection error:', err.message);
  process.exit(1);
});

const app = express();

// Middlewares
app.use(express.json({ limit: '2mb' }));
app.use(cors());
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false
}));
app.use(morgan('dev'));
app.use(
  '/api/auth',
  rateLimit({ windowMs: 15 * 60 * 1000, max: 50, standardHeaders: true, legacyHeaders: false })
);

// Static serving for uploads with CORS headers
app.use('/uploads', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
}, express.static(path.join(__dirname, 'uploads')));

// TODO: import route modules when created
const authRoutes = require('./routes/auth');
const noticeRoutes = require('./routes/notices');
const resultRoutes = require('./routes/results');
const facultyRoutes = require('./routes/faculty');
const eventRoutes = require('./routes/events');
const galleryRoutes = require('./routes/gallery');

// API routes (must come before static file serving)
app.use('/api/auth', authRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/results', resultRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/gallery', galleryRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Serve frontend static files (after API routes)
app.use(express.static(path.join(__dirname, '../frontend/public')));

// Fallback error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  console.error(err);
  if (err.message === 'Invalid file type') {
    return res.status(400).json({ message: 'Invalid file type' });
  }
  return res.status(500).json({ message: 'Server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));