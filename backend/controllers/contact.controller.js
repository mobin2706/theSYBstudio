import ContactMessage from '../models/ContactMessage.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

// @desc    Submit a new contact message
// @route   POST /api/v1/contact
// @access  Public
export const submitMessage = async (req, res, next) => {
  try {
    const { name, email, subject, service, message } = req.body;

    const newMsg = await ContactMessage.create({
      name,
      email,
      subject,
      service,
      message,
    });

    sendSuccess(res, 201, 'Message submitted successfully', newMsg);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all contact messages
// @route   GET /api/v1/contact
// @access  Private/Admin
export const getMessages = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const startIndex = (page - 1) * limit;

    const total = await ContactMessage.countDocuments();
    const messages = await ContactMessage.find()
      .skip(startIndex)
      .limit(limit)
      .sort('-createdAt');

    sendSuccess(res, 200, 'Messages retrieved', { 
      messages,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark message as read
// @route   PUT /api/v1/contact/:id/read
// @access  Private/Admin
export const markAsRead = async (req, res, next) => {
  try {
    const message = await ContactMessage.findById(req.params.id);

    if (!message) {
      return sendError(res, 404, 'Message not found');
    }

    message.isRead = true;
    await message.save();

    sendSuccess(res, 200, 'Message marked as read', message);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete message
// @route   DELETE /api/v1/contact/:id
// @access  Private/Admin
export const deleteMessage = async (req, res, next) => {
  try {
    const message = await ContactMessage.findById(req.params.id);

    if (!message) {
      return sendError(res, 404, 'Message not found');
    }

    await message.deleteOne();

    sendSuccess(res, 200, 'Message deleted', {});
  } catch (error) {
    next(error);
  }
};
