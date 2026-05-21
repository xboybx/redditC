import mongoose from 'mongoose';

const VoteSchema = new mongoose.Schema({
  user: {
    type: String, // BetterAuth User ID
    required: true,
  },
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true,
  },
  type: {
    type: String,
    enum: ['upvote', 'downvote'],
    required: true,
  }
}, { timestamps: true });

// Ensure a user can only have one vote per post
VoteSchema.index({ user: 1, post: 1 }, { unique: true });

export default mongoose.models.Vote || mongoose.model('Vote', VoteSchema);
