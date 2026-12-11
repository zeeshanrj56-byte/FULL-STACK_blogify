import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import postRoutes from './routes/posts.js';
import Upload from './models/Upload.js';

const app = express();
let databaseConnection;

async function ensureDatabase(_req, _res, next) {
  if (mongoose.connection.readyState === 1) return next();
  if (!process.env.MONGODB_URI) return next(new Error('MONGODB_URI is required.'));
  if (!databaseConnection) {
    databaseConnection = mongoose.connect(process.env.MONGODB_URI).catch((error) => {
      databaseConnection = undefined;
      throw error;
    });
  }
  try {
    await databaseConnection;
    next();
  } catch (error) {
    next(error);
  }
}

app.disable('x-powered-by');
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '4.5mb' }));
app.use(ensureDatabase);
app.get('/uploads/:imageId', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.imageId)) return res.status(404).end();
    const image = await Upload.findById(req.params.imageId).select('mimeType data');
    if (!image) return res.status(404).end();
    res.set({ 'Content-Type': image.mimeType, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' });
    res.send(image.data);
  } catch (error) {
    next(error);
  }
});
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false }));
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));
app.use((req, res) => res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` }));
app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status || (err.name === 'ValidationError' ? 400 : 500);
  res.status(status).json({ message: status === 500 ? 'Something went wrong. Please try again.' : err.message });
});

export default app;

