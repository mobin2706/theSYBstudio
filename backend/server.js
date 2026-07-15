import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/db.js';
import { errorHandler, notFound } from './middleware/error.middleware.js';

import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import apiRoutes from './routes/index.js';

// Load env vars
dotenv.config();

// Connect to database
await connectDB();

// Seed sample data if using in-memory database
if (process.env.USE_MEMORY_DB === 'true') {
  const { importData } = await import('./seeder.js');
  await importData();
}

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Standard Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: false,
    crossOriginResourcePolicy: false,
  })
);

// CORS — allow frontend origins
app.use(
  cors({
    origin: [
      'http://localhost:5001',
      'http://127.0.0.1:5001',
      'http://127.0.0.1:5500',
      'http://localhost:3000',
    ],
    credentials: true,
  })
);

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
});
app.use('/api', limiter);

// Logging Middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Serve static files — frontend and uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, '../frontend'), { index: false }));

// Swagger Documentation
try {
  const swaggerDocument = YAML.load(path.join(__dirname, 'docs', 'swagger.yaml'));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
} catch (e) {
  console.log('Swagger docs not found, skipping.');
}

// API Routes
app.use('/api/v1', apiRoutes);

// Health check
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({ status: 'success', message: 'API is running' });
});

// Login page — served at root and /login
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/login.html'));
});
app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/login.html'));
});
app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/signup.html'));
});
app.get('/profile', (req, res) => res.sendFile(path.join(__dirname, '../frontend/profile.html')));
app.get('/password', (req, res) => res.sendFile(path.join(__dirname, '../frontend/password.html')));
app.get('/upload', (req, res) => res.sendFile(path.join(__dirname, '../frontend/upload.html')));

// Dashboard — main portfolio (after login)
app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// SPA fallback — serve login for unknown routes
app.get('/{path}', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  // If requesting a file (has extension), skip
  if (req.path.includes('.')) return next();
  res.sendFile(path.join(__dirname, '../frontend/login.html'));
});

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✦ theSYBstudio API running on port ${PORT}`);
  console.log(`  Mode: ${process.env.NODE_ENV}`);
});
