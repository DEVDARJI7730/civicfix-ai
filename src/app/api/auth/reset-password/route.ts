import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';
import { hashPassword } from '@/lib/hash';

export async function POST(req: Request) {
  try {
    const db = await getDatabase();
    const body = await req.json();
    const { email, otp, newPassword } = body;
    
    if (!email || !otp || !newPassword) {
      return NextResponse.json({ error: 'Email, code, and new password are required' }, { status: 400 });
    }
    
    const user = await db.collection('users').findOne({ email: email.toLowerCase() });
    if (!user) {
      return NextResponse.json({ error: 'User not found.' }, { status: 400 });
    }
    
    if (!user.resetOtp || user.resetOtp !== otp) {
      return NextResponse.json({ error: 'Invalid or incorrect verification code.' }, { status: 400 });
    }
    
    // Check expiry
    if (user.resetOtpExpiry && new Date() > new Date(user.resetOtpExpiry)) {
      return NextResponse.json({ error: 'Verification code has expired. Please request a new one.' }, { status: 400 });
    }
    
    // Hash new password
    const hashedPassword = hashPassword(newPassword);
    
    // Save to user document, clearing OTP fields
    await db.collection('users').updateOne(
      { email: email.toLowerCase() },
      { 
        $set: { password: hashedPassword },
        $unset: { resetOtp: "", resetOtpExpiry: "" }
      }
    );
    
    return NextResponse.json({
      success: true,
      message: 'Password reset successful! You can now log in.'
    });
  } catch (err: any) {
    console.error('Reset password API error:', err);
    return NextResponse.json({ error: 'Failed to reset password' }, { status: 500 });
  }
}
