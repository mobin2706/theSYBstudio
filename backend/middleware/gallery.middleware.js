import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Ensure gallery directories exist
const galleryDir = 'uploads/gallery';
if (!fs.existsSync(galleryDir)) {
  fs.mkdirSync(galleryDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, galleryDir);
  },
  filename(req, file, cb) {
    cb(null, `gallery_${Date.now()}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (req, file, cb) => {
  const filetypes = /jpe?g|png|webp|gif|mp4|mov|webm/i;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = /image|video/.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Images and Videos only!'), false);
  }
};

const galleryUpload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit for videos
  fileFilter,
});

export default galleryUpload;
