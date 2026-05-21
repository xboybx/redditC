import mongoose from 'mongoose';

const PostSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  content: {
    type: String,
  },
  postType: {
    type: String,
    enum: ['text', 'image', 'link'],
    default: 'text',
  },
  mediaUrl: {
    type: String,
  },
  author: {
    type: String, // Changed to String for BetterAuth compatibility
    required: true,
  },
  community: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Community',
    required: true,
  },
  upvotes: [{
    type: String, // BetterAuth User IDs
  }],
  downvotes: [{
    type: String, // BetterAuth User IDs
  }],
  score: {
    type: Number,
    default: 0,
  }
}, { timestamps: true });

export default mongoose.models.Post || mongoose.model('Post', PostSchema);
