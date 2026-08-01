import { NextResponse } from 'next/server';
import { getDatabase } from '../../../lib/db';

export async function GET() {
  try {
    const db = await getDatabase();
    const issues = await db.collection('issues').find({}).toArray();
    return NextResponse.json(issues);
  } catch (err: any) {
    console.error('Database GET Issues error:', err);
    return NextResponse.json({ error: 'Failed to fetch issues' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const db = await getDatabase();
    const body = await req.json();
    
    // Ensure comments and other arrays are initialized properly
    const newIssue = {
      ...body,
      upvotes: body.upvotes || 0,
      upvotedBy: body.upvotedBy || [],
      comments: body.comments || [],
      volunteers: body.volunteers || [],
      createdAt: body.createdAt || new Date().toISOString()
    };

    const result = await db.collection('issues').insertOne(newIssue);
    return NextResponse.json({ success: true, id: body.id || result.insertedId });
  } catch (err: any) {
    console.error('Database POST Issue error:', err);
    return NextResponse.json({ error: 'Failed to create issue' }, { status: 500 });
  }
}
