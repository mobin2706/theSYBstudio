import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import User from './models/User.js';
import Project from './models/Project.js';
import Testimonial from './models/Testimonial.js';
import ContactMessage from './models/ContactMessage.js';
import { projects, testimonials } from './data/sampleData.js';

dotenv.config();

// connectDB(); // Removed from here

export const importData = async () => {
  try {
    await Project.deleteMany();
    await Testimonial.deleteMany();
    await ContactMessage.deleteMany();
    await User.deleteMany();

    // Create an Admin user
    const createdUsers = await User.create([
      {
        name: 'Admin User',
        email: 'admin@sybstudio.com',
        password: 'password123',
        role: 'admin',
      }
    ]);

    const adminUser = createdUsers[0]._id;

    // Add user reference to projects and testimonials
    const sampleProjects = projects.map((project) => {
      return { ...project, user: adminUser };
    });

    const sampleTestimonials = testimonials.map((testimonial) => {
      return { ...testimonial, user: adminUser };
    });

    await Project.insertMany(sampleProjects);
    await Testimonial.insertMany(sampleTestimonials);

    console.log('Sample Data dynamically seeded!');
  } catch (error) {
    console.error(`Error with seeding data: ${error}`);
  }
};

// Only run standalone if executed via CLI manually
if (process.argv[2] === '-d') {
  // destroyData(); logic...
} else if (import.meta.url === `file://${process.argv[1]}`) {
  connectDB().then(() => importData().then(() => process.exit()));
}
