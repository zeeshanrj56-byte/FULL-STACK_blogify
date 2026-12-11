import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  body: { type: String, required: true, trim: true, maxlength: 1200 }
}, { timestamps: true });

const postSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  slug: { type: String, required: true, unique: true, index: true },
  excerpt: { type: String, required: true, trim: true, maxlength: 240 },
  content: { type: String, required: true, trim: true, maxlength: 30000 },
  category: { type: String, required: true, trim: true, maxlength: 40 },
  coverImage: { type: String, default: '' },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  comments: [commentSchema]
}, { timestamps: true });

postSchema.index({ title: 'text', excerpt: 'text', content: 'text' });
export default mongoose.model('Post', postSchema);
