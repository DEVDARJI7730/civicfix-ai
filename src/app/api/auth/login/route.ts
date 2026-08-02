import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';
import { hashPassword } from '@/lib/hash';

export async function POST(req: Request) {
  try {
    const db = await getDatabase();
    const body = await req.json();
    const { email, password } = body;
    
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }
    
    const user = await db.collection('users').findOne({ email: email.toLowerCase() });
    
    if (!user) {
      return NextResponse.json({ error: 'Email address not registered. Please create a new account first!' }, { status: 400 });
    }
    
    // Hash the password input to verify
    const hashedInput = hashPassword(password);
    if (user.password && user.password !== hashedInput) {
      return NextResponse.json({ error: 'Incorrect password. Please try again.' }, { status: 400 });
    }
    
    // Omit sensitive fields from user response
    const { password: _, resetOtp: __, resetOtpExpiry: ___, ...safeUser } = user;
    
    return NextResponse.json({ success: true, user: safeUser });
  } catch (err: any) {
    console.error('Database login API error:', err);
    return NextResponse.json({ error: 'Server authentication failed' }, { status: 500 });
  }
}
