import { NextResponse } from 'next/server';
import { getDatabase } from '../../../../lib/db';

export async function POST(req: Request) {
  try {
    const db = await getDatabase();
    const body = await req.json();
    const { phone, otp } = body;
    
    if (!phone || !otp) {
      return NextResponse.json({ error: 'Phone number and verification OTP code are required' }, { status: 400 });
    }
    
    // Clean phone number (extract last 10 digits)
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    
    // Check DB
    const otpDoc = await db.collection('phone_otps').findOne({ phone: cleanPhone });
    if (!otpDoc || otpDoc.otp !== otp) {
      return NextResponse.json({ error: 'Invalid or incorrect verification code.' }, { status: 400 });
    }
    
    if (otpDoc.expiry && new Date() > new Date(otpDoc.expiry)) {
      return NextResponse.json({ error: 'Verification code has expired. Please request a new one.' }, { status: 400 });
    }
    
    // Delete OTP document after success
    await db.collection('phone_otps').deleteOne({ phone: cleanPhone });
    
    const email = `${cleanPhone}@phone.civicfix.in`;
    const name = `Citizen #${cleanPhone.slice(-4)}`;
    
    // Fetch or create user in users collection
    let user = await db.collection('users').findOne({ email });
    if (!user) {
      const newUser = {
        email,
        name,
        role: 'Citizen',
        avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(email)}`,
        points: 100,
        badges: ['Quick Joiner'],
        createdAt: new Date().toISOString()
      };
      await db.collection('users').insertOne(newUser);
      user = await db.collection('users').findOne({ email });
    }
    
    if (!user) {
      return NextResponse.json({ error: 'Failed to create or retrieve user profile.' }, { status: 500 });
    }
    
    return NextResponse.json({
      success: true,
      user: {
        email: user.email,
        name: user.name,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (err: any) {
    console.error('Phone Verify API Error:', err);
    return NextResponse.json({ error: 'Failed to verify phone OTP' }, { status: 500 });
  }
}
