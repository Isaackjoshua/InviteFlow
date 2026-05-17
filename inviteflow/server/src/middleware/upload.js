const multer = require('multer');
const path = require('path');
const fs = require('fs');
const config = require('../config');

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

const storage = (subDir) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      const dest = path.join(config.uploadDir, subDir);
      ensureDir(dest);
      cb(null, dest);
    },
    filename: (req, file, cb) => {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${unique}${path.extname(file.originalname)}`);
    },
  });

const csvFilter = (req, file, cb) => {
  if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
    cb(null, true);
  } else {
    cb(new Error('Only CSV files are allowed'), false);
  }
};

const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const csvUpload = multer({
  storage: storage('temp'),
  fileFilter: csvFilter,
  limits: { fileSize: config.maxFileSize },
});

const imageUpload = multer({
  storage: storage('templates'),
  fileFilter: imageFilter,
  limits: { fileSize: config.maxFileSize },
});

module.exports = { csvUpload, imageUpload };
