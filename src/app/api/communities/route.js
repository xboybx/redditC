import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Community from '@/models/Community';
import { auth } from '@/lib/auth';

export async function GET(req) {
  try {
    await connectToDatabase();
    const communities = await Community.find().sort({ createdAt: -1 });
    return NextResponse.json(communities, { status: 200 });
  } catch (error) {
    return NextResponse.json({ message: 'Error fetching communities' }, { status: 500 });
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
    const { name, description } = await req.json();

    if (!name || !description) {
      return NextResponse.json({ message: 'Missing fields' }, { status: 400 });
    }

    const existing = await Community.findOne({ name });
    if (existing) {
      return NextResponse.json({ message: 'Community already exists' }, { status: 409 });
    }

    const community = await Community.create({
      name,
      description,
      creator: user.id, // BetterAuth uses user.id
    });

    return NextResponse.json(community, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
