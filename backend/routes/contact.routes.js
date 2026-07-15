import express from 'express';
import {
  submitMessage,
  getMessages,
  markAsRead,
  deleteMessage
} from '../controllers/contact.controller.js';
import { protect, admin } from '../middleware/auth.middleware.js';

const router = express.Router();

router
  .route('/')
  .post(submitMessage)
  .get(protect, admin, getMessages);

router
  .route('/:id/read')
  .put(protect, admin, markAsRead);

router
  .route('/:id')
  .delete(protect, admin, deleteMessage);

export default router;
