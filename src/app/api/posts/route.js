import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Post from '@/models/Post';
import User from '@/models/User'; // Ensure User model is registered
import Community from '@/models/Community'; // Ensure Community model is registered
import { auth } from '@/lib/auth';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const sort = searchParams.get('sort') || 'new'; // 'new' or 'popular'
    
    let sortConfig = { createdAt: -1 };
    if (sort === 'popular') {
      sortConfig = { score: -1, createdAt: -1 };
    }

    await connectToDatabase();
    // Populate author and community for display
    const posts = await Post.find()
      .populate('author', 'username')
      .populate('community', 'name')
      .sort(sortConfig)
      .limit(50); // limit for now

    return NextResponse.json(posts, { status: 200 });
  } catch (error) {
    console.error('Error in GET /api/posts:', error);
    return NextResponse.json({ message: 'Error fetching posts', error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await auth.api.getSession({ headers: req.headers });
    if (!session) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const user = session.user;

    await connectToDatabase();
    const { title, content, communityId, postType, mediaUrl } = await req.json();

    if (!title || !communityId) {
      return NextResponse.json({ message: 'Missing fields' }, { status: 400 });
    }

    const post = await Post.create({
      title,
      content,
      community: communityId,
      author: user.id, // BetterAuth
      postType: postType || 'text',
      mediaUrl: mediaUrl || '',
    });

    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
