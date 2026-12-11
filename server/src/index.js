import mongoose from 'mongoose';
import app from './app.js';

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required. Copy server/.env.example to server/.env.');
if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required. Copy server/.env.example to server/.env.');

const port = process.env.PORT || 5000;
mongoose.connect(process.env.MONGODB_URI)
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
