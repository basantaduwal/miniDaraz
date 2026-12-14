import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import { apiLimiter } from './middleware/rateLimiter.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';

// Initialize the Express app
const app = express();

// Trust reverse proxy headers (required for express-rate-limit behind proxy)
app.set('trust proxy', 1);

// Define ESM directory paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. Security Middlewares
app.use(helmet({
  contentSecurityPolicy: false,
  xFrameOptions: false,
  crossOriginResourcePolicy: false,
  crossOriginOpenerPolicy: false,
  crossOriginEmbedderPolicy: false,
  originAgentCluster: false,
  referrerPolicy: false,
}));

// CORS Configuration
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map((u) => u.trim()) : []),
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow same-origin, curl/no-origin, configured origins, or AI Studio preview origins
    if (
      !origin ||
      !process.env.CLIENT_URL ||
      allowedOrigins.some(o => o.replace(/\/$/, '') === origin.replace(/\/$/, ''))
    ) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Apply rate limiting to all api calls
app.use('/api', apiLimiter);

// 2. Request Parsing Middlewares
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 3. Static Assets Routes
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 4. API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// 5. API Health Check Route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Mini Daraz API is running smoothly',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date(),
    uptime: process.uptime()
  });
});

// 6. Serve React Client Build
const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
} else {
  app.use(notFound);
}

// Handle unmatched /api routes cleanly
app.use('/api', notFound);

// Database offline fallback middleware
app.use((err, req, res, next) => {
  const isDbError =
    err.name === 'MongooseError' ||
    err.name === 'MongoNetworkError' ||
    err.name === 'MongoServerSelectionError' ||
    (err.message && (
      err.message.includes('buffering timed out') ||
      err.message.includes('Client must be connected')
    ));

  if (isDbError) {
    console.warn('[AI Studio] Database offline — returning mock empty response');
    if (req.method === 'GET') {
      if (req.path === '/api/products') {
        return res.json({ success: true, count: 0, products: [] });
      }
      if (req.path === '/api/orders' || req.path === '/api/orders/my-orders') {
        return res.json({ success: true, count: 0, orders: [] });
      }
      if (req.path === '/api/users') {
        return res.json({ success: true, count: 0, users: [] });
      }
      if (req.path === '/api/cart') {
        return res.json({ success: true, cart: { items: [], totalPrice: 0 } });
      }
      return res.json(req.path.endsWith('s') || req.path.endsWith('s/') ? [] : {});
    }
    return res.status(503).json({
      success: false,
      message: 'Service temporarily unavailable (database offline)',
      error: 'Service temporarily unavailable (database offline)',
    });
  }
  next(err);
});

// 7. Centralized Error Handler Middleware
app.use(errorHandler);

export default app;
