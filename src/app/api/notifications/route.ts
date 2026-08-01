import { NextResponse } from 'next/server';
import { getDatabase } from '../../../lib/db';

export async function GET() {
  try {
    const db = await getDatabase();
    const notifications = await db.collection('notifications').find({}).toArray();
    return NextResponse.json(notifications);
  } catch (err: any) {
    console.error('Database GET Notifications error:', err);
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const db = await getDatabase();
    const body = await req.json();
    
    const newNotif = {
      ...body,
      createdAt: body.createdAt || new Date().toISOString()
    };
    
    await db.collection('notifications').insertOne(newNotif);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('Database POST Notification error:', err);
    return NextResponse.json({ error: 'Failed to log notification' }, { status: 500 });
  }
}
