import mongoose from 'mongoose';

const uploadSchema = new mongoose.Schema({
  mimeType: { type: String, required: true, enum: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] },
  data: { type: Buffer, required: true }
}, { timestamps: true, versionKey: false });

export default mongoose.model('Upload', uploadSchema);
