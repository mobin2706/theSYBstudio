import Gallery from '../models/Gallery.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// @desc    Upload gallery item
// @route   POST /api/v1/gallery/upload
// @access  Private
export const uploadGalleryItem = async (req, res, next) => {
  try {
    if (!req.file) {
      return sendError(res, 400, 'Please upload a file');
    }

    const { title, description, type } = req.body;
    
    const finalType = type || (req.file.mimetype.startsWith('video') ? 'video' : 'photo');

    const galleryItem = await Gallery.create({
      title: title || 'Untitled',
      description: description || '',
      type: finalType,
      url: `/uploads/gallery/${req.file.filename}`,
      user: req.user.id
    });

    sendSuccess(res, 201, 'File uploaded to gallery', galleryItem);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all gallery items
// @route   GET /api/v1/gallery
// @access  Public
export const getGalleryItems = async (req, res, next) => {
  try {
    const items = await Gallery.find().sort({ createdAt: -1 });
    sendSuccess(res, 200, 'Gallery items fetched', items);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete gallery item
// @route   DELETE /api/v1/gallery/:id
// @access  Private
export const deleteGalleryItem = async (req, res, next) => {
  try {
    const item = await Gallery.findById(req.params.id);

    if (!item) {
      return sendError(res, 404, 'Item not found');
    }

    // Check ownership
    if (item.user.toString() !== req.user.id) {
      return sendError(res, 403, 'Not authorized to delete this item');
    }

    // Delete physical file
    const filePath = path.join(__dirname, '../../', item.url);
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {
        console.error('Error deleting file:', err);
      }
    }

    await item.deleteOne();
    sendSuccess(res, 200, 'Item and file removed successfully');
  } catch (error) {
    next(error);
  }
};
