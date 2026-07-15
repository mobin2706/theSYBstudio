import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer;

const connectDB = async () => {
  try {
    if (process.env.USE_MEMORY_DB === 'true') {
      console.log('Starting Memory MongoDB Server...');
      mongoServer = await MongoMemoryServer.create();
      console.log('Memory MongoDB Server started, getting URI...');
      const mongoUri = mongoServer.getUri();
      console.log(`Connecting to Mongoose with URI: ${mongoUri}`);
      const conn = await mongoose.connect(mongoUri);
      console.log(`Memory MongoDB Connected: ${conn.connection.host}`);
      return;
    }

    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
