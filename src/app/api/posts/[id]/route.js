import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Post from '@/models/Post';

export async function GET(req, { params }) {
  try {
    await connectToDatabase();
    const postId = (await params).id;
    const post = await Post.findById(postId)
      .populate('author', 'username')
      .populate('community', 'name');

    if (!post) {
      return NextResponse.json({ message: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json(post, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Error fetching post' }, { status: 500 });
  }
}
