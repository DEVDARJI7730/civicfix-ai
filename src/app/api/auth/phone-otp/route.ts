import { NextResponse } from 'next/server';
import { getDatabase } from '../../../../lib/db';

export async function POST(req: Request) {
  try {
    const db = await getDatabase();
    const body = await req.json();
    const { phone } = body;
    
    if (!phone || phone.length < 10) {
      return NextResponse.json({ error: 'Valid 10-digit phone number is required' }, { status: 400 });
    }
    
    // Clean phone number (extract last 10 digits)
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    
    // Generate 4-digit code
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    const expiry = new Date(Date.now() + 5 * 60 * 1000).toISOString(); // 5 mins validity
    
    // Save to DB
    await db.collection('phone_otps').updateOne(
      { phone: cleanPhone },
      { $set: { phone: cleanPhone, otp, expiry } },
      { upsert: true }
    );
    
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const twilioPhone = process.env.TWILIO_PHONE_NUMBER;
    
    let smsSent = false;
    let logMessage = 'Simulated SMS OTP code generated.';
    
    if (accountSid && authToken && twilioPhone) {
      try {
        const authString = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
        const res = await fetch(
          `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Basic ${authString}`,
              'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: new URLSearchParams({
              From: twilioPhone,
              To: `+91${cleanPhone}`,
              Body: `CivicFix AI: Your login verification code is ${otp}. Valid for 5 minutes.`
            })
          }
        );
        
        if (res.ok) {
          smsSent = true;
          logMessage = 'Real SMS successfully sent via Twilio.';
        } else {
          const errData = await res.json();
          console.error('Twilio Response Error:', errData);
          logMessage = `Twilio API returned error: ${errData.message}. Showing simulated code fallback.`;
        }
      } catch (err: any) {
        console.error('Twilio request failed:', err);
        logMessage = `Twilio request failed: ${err.message}. Showing simulated code fallback.`;
      }
    }
    
    return NextResponse.json({
      success: true,
      smsSent,
      message: logMessage,
      simulatedOtp: !smsSent ? otp : undefined
    });
  } catch (err: any) {
    console.error('Phone OTP Request API Error:', err);
    return NextResponse.json({ error: 'Failed to request OTP' }, { status: 500 });
  }
}
