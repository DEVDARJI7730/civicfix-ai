import { NextResponse } from 'next/server';
import { getDatabase } from '../../../../lib/db';
import nodemailer from 'nodemailer';

const isTempEmail = (emailStr: string) => {
  if (!emailStr || !emailStr.includes('@')) return true;
  const domain = emailStr.toLowerCase().split('@')[1];
  
  const ALLOWED_DOMAINS = [
    'gmail.com', 'yahoo.com', 'yahoo.co.in', 'ymail.com', 
    'outlook.com', 'hotmail.com', 'live.com', 'msn.com', 
    'icloud.com', 'me.com', 'mac.com', 'proton.me', 
    'protonmail.com', 'zoho.com', 'zoho.in', 'mail.com', 
    'yandex.com', 'gmx.com', 'aol.com', 'phone.civicfix.in',
    'municipal.gov.in', 'municipal.co.in'
  ];
  
  // Allow official municipal, government, and university email domains
  if (ALLOWED_DOMAINS.includes(domain)) return false; 
  if (domain.endsWith('.gov') || domain.endsWith('.gov.in') || domain.endsWith('.nic.in')) return false; 
  if (domain.endsWith('.edu') || domain.endsWith('.edu.in') || domain.endsWith('.ac.in')) return false; 
  
  return true; // Mark any other domain as temporary/untrusted
};

export async function POST(req: Request) {
  try {
    const db = await getDatabase();
    const body = await req.json();
    const { email } = body;
    
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }
    
    if (isTempEmail(email)) {
      return NextResponse.json({ error: 'Access Denied: Please use a trusted email provider (like Gmail, Yahoo, Outlook, or official government/university domains).' }, { status: 400 });
    }
    
    // Check if user already exists
    const existing = await db.collection('users').findOne({ email: email.toLowerCase() });
    if (existing) {
      return NextResponse.json({ error: 'Email address already registered. Please sign in instead!' }, { status: 400 });
    }
    
    // Generate a 4-digit registration OTP
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 mins validity
    
    // Save to temp registration collection
    await db.collection('registration_otps').updateOne(
      { email: email.toLowerCase() },
      { $set: { email: email.toLowerCase(), otp, expiry } },
      { upsert: true }
    );
    
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
    const smtpPort = parseInt(process.env.SMTP_PORT || '465');
    
    let emailSentStatus = false;
    let logMessage = 'Simulated registration OTP code created.';
    
    if (smtpUser && smtpPass) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: {
            user: smtpUser,
            pass: smtpPass
          }
        });
        
        await transporter.sendMail({
          from: `"CivicFix AI" <${smtpUser}>`,
          to: email,
          subject: 'CivicFix AI - Verify Your Account',
          html: `
            <div style="font-family: Arial, sans-serif; padding: 25px; background-color: #0c0a09; color: #fafaf9; border-radius: 16px; max-width: 500px; margin: auto; border: 1px solid #2e2a24;">
              <div style="text-align: center; margin-bottom: 20px;">
                <h1 style="color: #6366f1; margin: 0; font-size: 24px;">CivicFix.AI</h1>
                <p style="font-size: 12px; color: #a8a29e; margin: 5px 0 0 0;">Secure City Management System</p>
              </div>
              <p style="font-size: 14px; line-height: 1.5; color: #fafaf9;">Hello,</p>
              <p style="font-size: 14px; line-height: 1.5; color: #d6d3d1;">Thank you for joining CivicFix AI! To verify your registration and activate your account, please enter the following 4-digit code in the registration form:</p>
              <div style="background-color: #1c1917; border: 1px solid #44403c; padding: 18px; border-radius: 12px; text-align: center; margin: 25px 0;">
                <span style="font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #6366f1; font-family: monospace;">${otp}</span>
              </div>
              <p style="font-size: 13px; color: #a8a29e; line-height: 1.5;">This registration code is active for <strong>10 minutes</strong>. If you did not request this, you can ignore this email.</p>
              <hr style="border: 0; border-top: 1px solid #2e2a24; margin: 25px 0;" />
              <p style="font-size: 10px; color: #78716c; text-align: center; margin: 0;">Automated Verification System &bull; CivicFix.AI</p>
            </div>
          `
        });
        emailSentStatus = true;
        logMessage = 'Real verification email sent successfully.';
      } catch (err: any) {
        console.error('Nodemailer registration code failed:', err);
        logMessage = `Failed to send real email: ${err.message}. Showing simulated code fallback.`;
      }
    }
    
    return NextResponse.json({
      success: true,
      emailSent: emailSentStatus,
      message: logMessage,
      simulatedOtp: !emailSentStatus ? otp : undefined
    });
  } catch (err: any) {
    console.error('Registration OTP API error:', err);
    return NextResponse.json({ error: 'Failed to process registration request' }, { status: 500 });
  }
}
