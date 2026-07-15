import express from 'express';
import {
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial
} from '../controllers/testimonial.controller.js';
import { protect, admin } from '../middleware/auth.middleware.js';

const router = express.Router();

router
  .route('/')
  .get(getTestimonials)
  .post(protect, admin, createTestimonial);

router
  .route('/:id')
  .put(protect, admin, updateTestimonial)
  .delete(protect, admin, deleteTestimonial);

export default router;
