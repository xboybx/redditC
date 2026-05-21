import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Comment from '@/models/Comment';
import { auth } from '@/lib/auth';

export async function GET(req, { params }) {
  try {
    await connectToDatabase();
    const postId = (await params).id;
    // Get all comments for the post and populate author
    const comments = await Comment.find({ post: postId })
      .populate('author', 'username name')
      .sort({ createdAt: -1 });

    // Build a nested comment structure
    const commentMap = {};
    const nestedComments = [];

    // First, create a map of all comments by id
    comments.forEach(comment => {
      commentMap[comment._id] = { ...comment.toObject(), replies: [] };
    });

    // Then organize them into a nested structure
    comments.forEach(comment => {
      const commentObj = commentMap[comment._id];
      if (comment.parentId) {
        // If it has a parent, add it to the parent's replies
        if (commentMap[comment.parentId]) {
          commentMap[comment.parentId].replies.push(commentObj);
        } else {
          // If parent not found, add as top-level
          nestedComments.push(commentObj);
        }
      } else {
        // Top-level comment
        nestedComments.push(commentObj);
      }
    });

    return NextResponse.json(nestedComments, { status: 200 });
  } catch (error) {
    console.error('Error fetching comments:', error);
    return NextResponse.json({ message: 'Error fetching comments' }, { status: 500 });
  }
}

export async function POST(req, { params }) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const user = session.user;

    await connectToDatabase();
    const { content, parentId } = await req.json();
    const postId = (await params).id;

    if (!content) {
      return NextResponse.json({ message: 'Missing content' }, { status: 400 });
    }

    const commentData = {
      content,
      post: postId,
      author: user.id,
    };

    // Only add parentId if it's provided
    if (parentId) {
      commentData.parentId = parentId;
    }

    const comment = await Comment.create(commentData);

    const populatedComment = await Comment.findById(comment._id).populate('author', 'username name');

    return NextResponse.json(populatedComment, { status: 201 });
  } catch (error) {
    console.error('Error creating comment:', error);
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}