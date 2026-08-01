import { NextResponse } from 'next/server';
import { getDatabase } from '../../../lib/db';

export async function GET() {
  try {
    const db = await getDatabase();
    const users = await db.collection('users').find({}).toArray();
    return NextResponse.json(users);
  } catch (err: any) {
    console.error('Database GET Users error:', err);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const db = await getDatabase();
    const body = await req.json();
    
    const { _id, email, ...updateFields } = body;
    
    await db.collection('users').updateOne(
      { email: email },
      { $set: { email, ...updateFields } },
      { upsert: true }
    );
    
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('Database PUT User error:', err);
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}
