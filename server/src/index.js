import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import authRoutes from './routes/auth.js';
import postRoutes from './routes/posts.js';

const app = express();
const uploadsDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '../uploads');
app.disable('x-powered-by');
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '8mb' }));
app.use('/uploads', express.static(uploadsDirectory, { maxAge: '7d', immutable: true }));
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

const port = process.env.PORT || 5000;
if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required. Copy server/.env.example to server/.env.');
mkdir(uploadsDirectory, { recursive: true })
  .then(() => mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/inkwell'))
  .then(() => app.listen(port, () => console.log(`Blogify API listening on http://localhost:${port}`)))
  .catch((error) => {
    console.error('Could not connect to MongoDB:', error.message);
    if (error.code) console.error('MongoDB error code:', error.code);
    if (error.cause?.code || error.cause?.message) {
      console.error('Underlying connection error:', [error.cause.code, error.cause.message].filter(Boolean).join(' '));
    }
    const servers = error.reason?.servers;
    if (servers?.size) {
      for (const [host, server] of servers) {
        if (server.error) console.error(`MongoDB node ${host}:`, [server.error.code, server.error.message].filter(Boolean).join(' '));
      }
    }
    process.exit(1);
  });
