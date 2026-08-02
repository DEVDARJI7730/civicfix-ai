import { NextResponse } from 'next/server';
import { getDatabase } from '../../../lib/db';
import nodemailer from 'nodemailer';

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
    const ticketId = body.id || result.insertedId.toString();
    
    // Send email alert to reporter if Gmail/SMTP credentials exist and email is valid
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const reporterEmail = body.reporterEmail;
    
    if (smtpUser && smtpPass && reporterEmail && reporterEmail.includes('@') && !reporterEmail.endsWith('@phone.civicfix.in')) {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST || 'smtp.gmail.com',
          port: parseInt(process.env.SMTP_PORT || '465'),
          secure: true,
          auth: {
            user: smtpUser,
            pass: smtpPass
          }
        });
        
        const ticketShort = typeof ticketId === 'string' ? ticketId.slice(-6) : ticketId;
        const reporterName = body.reporterName || 'Citizen Contributor';
        
        await transporter.sendMail({
          from: `"CivicFix AI" <${smtpUser}>`,
          to: reporterEmail,
          subject: `CivicFix AI - Ticket #${ticketShort} Registered Successfully`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 25px; background-color: #0c0a09; color: #fafaf9; border-radius: 16px; max-width: 500px; margin: auto; border: 1px solid #2e2a24;">
              <div style="text-align: center; margin-bottom: 20px;">
                <h1 style="color: #6366f1; margin: 0; font-size: 24px;">CivicFix.AI</h1>
                <p style="font-size: 12px; color: #a8a29e; margin: 5px 0 0 0;">Secure City Management System</p>
              </div>
              <h2 style="color: #fafaf9; font-size: 18px; border-bottom: 1px solid #2e2a24; padding-bottom: 10px;">Ticket Registered Successfully!</h2>
              <p style="font-size: 14px; line-height: 1.5; color: #d6d3d1;">Hello <strong>${reporterName}</strong>,</p>
              <p style="font-size: 14px; line-height: 1.5; color: #d6d3d1;">Your civic complaint has been successfully registered on the CivicFix AI portal. Here are your ticket details:</p>
              
              <div style="background-color: #1c1917; border: 1px solid #44403c; padding: 18px; border-radius: 12px; margin: 20px 0; font-size: 13.5px; line-height: 1.6; color: #fafaf9;">
                <div><strong>Ticket ID:</strong> <span style="font-family: monospace; color: #6366f1; font-weight: bold;">#${ticketShort}</span></div>
                <div><strong>Category:</strong> ${body.category || 'Municipal Issue'}</div>
                <div><strong>Title:</strong> ${body.title || 'Civic Infrastructure Complaint'}</div>
                <div><strong>Severity:</strong> <span style="color: ${body.severity === 'Critical' ? '#ef4444' : '#f59e0b'}; font-weight: bold;">${body.severity || 'Medium'}</span></div>
                <div><strong>Assigned To:</strong> ${body.department || 'Municipal Corporation'}</div>
                <div><strong>Estimated Time:</strong> ${body.estimatedTime || '48 Hours'}</div>
              </div>
              
              <p style="font-size: 13px; color: #a8a29e; line-height: 1.5;">Our smart routing engine has automatically forwarded this ticket to the respective department. You will receive updates directly here as the status changes.</p>
              <hr style="border: 0; border-top: 1px solid #2e2a24; margin: 25px 0;" />
              <p style="font-size: 10px; color: #78716c; text-align: center; margin: 0;">Automated System Alerts &bull; CivicFix.AI</p>
            </div>
          `
        });
      } catch (mailErr) {
        console.error('Failed to send ticket registration email:', mailErr);
      }
    }
    
    return NextResponse.json({ success: true, id: ticketId });
  } catch (err: any) {
    console.error('Database POST Issue error:', err);
    return NextResponse.json({ error: 'Failed to create issue' }, { status: 500 });
  }
}
