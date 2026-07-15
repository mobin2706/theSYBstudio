import Testimonial from '../models/Testimonial.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

// @desc    Get all testimonials
// @route   GET /api/v1/testimonials
// @access  Public
export const getTestimonials = async (req, res, next) => {
  try {
    const testimonials = await Testimonial.find().sort('-createdAt');
    sendSuccess(res, 200, 'Testimonials retrieved successfully', testimonials);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a testimonial
// @route   POST /api/v1/testimonials
// @access  Private/Admin
export const createTestimonial = async (req, res, next) => {
  try {
    req.body.user = req.user.id;
    const testimonial = await Testimonial.create(req.body);
    sendSuccess(res, 201, 'Testimonial created successfully', testimonial);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a testimonial
// @route   PUT /api/v1/testimonials/:id
// @access  Private/Admin
export const updateTestimonial = async (req, res, next) => {
  try {
    let testimonial = await Testimonial.findById(req.params.id);

    if (!testimonial) {
      return sendError(res, 404, 'Testimonial not found');
    }

    testimonial = await Testimonial.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    sendSuccess(res, 200, 'Testimonial updated successfully', testimonial);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a testimonial
// @route   DELETE /api/v1/testimonials/:id
// @access  Private/Admin
export const deleteTestimonial = async (req, res, next) => {
  try {
    const testimonial = await Testimonial.findById(req.params.id);

    if (!testimonial) {
      return sendError(res, 404, 'Testimonial not found');
    }

    await testimonial.deleteOne();

    sendSuccess(res, 200, 'Testimonial deleted successfully', {});
  } catch (error) {
    next(error);
  }
};
