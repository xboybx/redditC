import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Post from '@/models/Post';
import Vote from '@/models/Vote';
import { auth } from '@/lib/auth';

export async function POST(req, { params }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const user = session.user;

    await connectToDatabase();
    const { type } = await req.json(); // 'upvote' or 'downvote'
    const postId = (await params).id;

    const post = await Post.findById(postId);
    if (!post) {
      return NextResponse.json({ message: 'Post not found' }, { status: 404 });
    }

    const userId = user.id;

    // Check for existing vote
    const existingVote = await Vote.findOne({ user: userId, post: postId });

    if (existingVote) {
      if (existingVote.type === type) {
        // Toggle off if clicking the same vote again
        await Vote.findByIdAndDelete(existingVote._id);
      } else {
        // Change vote
        existingVote.type = type;
        await existingVote.save();
      }
    } else {
      // New vote
      await Vote.create({ user: userId, post: postId, type });
    }

    // Recalculate score safely
    const upvotesCount = await Vote.countDocuments({ post: postId, type: 'upvote' });
    const downvotesCount = await Vote.countDocuments({ post: postId, type: 'downvote' });
    
    post.score = upvotesCount - downvotesCount;
    await post.save();

    return NextResponse.json({ score: post.score }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
