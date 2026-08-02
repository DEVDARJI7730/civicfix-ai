import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';
import { hashPassword } from '@/lib/hash';
import tempDomains from '@/lib/tempEmailDomains.json';

const isTempEmail = (emailStr: string) => {
  if (!emailStr || !emailStr.includes('@')) return false;
  const domain = emailStr.toLowerCase().split('@')[1];
  return tempDomains.includes(domain);
};

export async function GET() {
  try {
    const db = await getDatabase();
    const users = await db.collection('users').find({}, { projection: { password: 0, resetOtp: 0, resetOtpExpiry: 0 } }).toArray();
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
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }
    
    if (isTempEmail(email)) {
      return NextResponse.json({ error: 'Access Denied: Temporary / disposable email addresses are not allowed on this platform.' }, { status: 400 });
    }
    
    await db.collection('users').updateOne(
      { email: email.toLowerCase() },
      { $set: { email: email.toLowerCase(), ...updateFields } },
      { upsert: true }
    );
    
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('Database PUT User error:', err);
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const db = await getDatabase();
    const body = await req.json();
    
    const { email, name, role, avatar, points, badges, password, otp } = body;
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }
    
    if (isTempEmail(email)) {
      return NextResponse.json({ error: 'Access Denied: Temporary / disposable email addresses are not allowed on this platform.' }, { status: 400 });
    }
    
    const existing = await db.collection('users').findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json({ error: 'User already exists with this email address' }, { status: 400 });
    }

    // Verify OTP code if a password is set (manual email registration)
    if (password) {
      if (!otp) {
        return NextResponse.json({ error: 'Verification code (OTP) is required to register.' }, { status: 400 });
      }
      
      const otpDoc = await db.collection('registration_otps').findOne({ email: email.toLowerCase() });
      if (!otpDoc || otpDoc.otp !== otp) {
        return NextResponse.json({ error: 'Invalid or incorrect verification code.' }, { status: 400 });
      }
      
      if (otpDoc.expiry && new Date() > new Date(otpDoc.expiry)) {
        return NextResponse.json({ error: 'Verification code has expired. Please request a new one.' }, { status: 400 });
      }
      
      // Delete OTP document after success
      await db.collection('registration_otps').deleteOne({ email: email.toLowerCase() });
    }
    
    const newUser = {
      email: email.toLowerCase(),
      name,
      role,
      avatar,
      points: points || 0,
      badges: badges || [],
      password: password ? hashPassword(password) : '',
      createdAt: new Date().toISOString()
    };
    
    await db.collection('users').insertOne(newUser);
    return NextResponse.json({ success: true, user: newUser });
  } catch (err: any) {
    console.error('Database POST User error:', err);
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}
