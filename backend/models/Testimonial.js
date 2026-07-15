import mongoose from 'mongoose';

const testimonialSchema = new mongoose.Schema(
  {
    clientName: {
      type: String,
      required: [true, 'Please add the client name'],
      trim: true,
    },
    clientRole: {
      type: String,
      required: [true, 'Please add the client role/company'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Please add the testimonial content'],
      maxlength: [1000, 'Testimonial cannot exceed 1000 characters'],
    },
    rating: {
      type: Number,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating must can not be more than 5'],
      required: [true, 'Please add a rating'],
      default: 5
    },
    avatarColorHue: {
      type: Number,
      default: 260
    },
    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true, // The admin user who created it
    },
  },
  {
    timestamps: true,
  }
);

const Testimonial = mongoose.model('Testimonial', testimonialSchema);

export default Testimonial;
