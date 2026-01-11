const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const makeUpload = (subdir, allowedMime = [], limits = {}) => {
  const dest = path.join(__dirname, '..', 'uploads', subdir);
  ensureDir(dest);

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dest),
    filename: (_req, file, cb) => {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      const ext = path.extname(file.originalname);
      cb(null, `${unique}${ext}`);
    },
  });

  const fileFilter = (_req, file, cb) => {
    if (allowedMime.length === 0 || allowedMime.includes(file.mimetype)) return cb(null, true);
    return cb(new Error('Invalid file type'));
  };

  return multer({ storage, fileFilter, limits });
};

module.exports = {
  pdfUpload: makeUpload('notices', ['application/pdf'], { fileSize: 5 * 1024 * 1024 }),
  resultPdfUpload: makeUpload('results', ['application/pdf'], { fileSize: 5 * 1024 * 1024 }),
  imageUpload: makeUpload('gallery', ['image/jpeg', 'image/png', 'image/webp'], { fileSize: 5 * 1024 * 1024 }),
  facultyPhotoUpload: makeUpload('faculty', ['image/jpeg', 'image/png', 'image/webp'], { fileSize: 5 * 1024 * 1024 }),
};

