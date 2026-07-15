import express from 'express';
import { uploadGalleryItem, getGalleryItems, deleteGalleryItem } from '../controllers/gallery.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import galleryUpload from '../middleware/gallery.middleware.js';

const router = express.Router();

router.get('/', getGalleryItems);
router.post('/upload', protect, galleryUpload.single('file'), uploadGalleryItem);
router.delete('/:id', protect, deleteGalleryItem);

export default router;
