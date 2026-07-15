import express from 'express';

import authRoutes from './auth.routes.js';
import projectRoutes from './project.routes.js';
import testimonialRoutes from './testimonial.routes.js';
import contactRoutes from './contact.routes.js';
import galleryRoutes from './gallery.routes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);
router.use('/testimonials', testimonialRoutes);
router.use('/contact', contactRoutes);
router.use('/gallery', galleryRoutes);

export default router;
