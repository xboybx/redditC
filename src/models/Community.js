import mongoose from 'mongoose';

const CommunitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  creator: {
    type: String, // BetterAuth User ID
    required: true,
  },
}, { timestamps: true });

export default mongoose.models.Community || mongoose.model('Community', CommunitySchema);
