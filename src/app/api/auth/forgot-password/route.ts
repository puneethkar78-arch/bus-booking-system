import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

export async function POST(req: Request) {
  try {
    const { email, resetCode, newPassword } = await req.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const db = getDb();
    const user = db.prepare('SELECT id, name FROM users WHERE email = ?').get(email.toLowerCase().trim()) as any;
    if (!user) {
      // Don't leak if email exists or not
      return NextResponse.json({ success: true, message: 'If this email exists, a password reset code has been generated.' });
    }

    // If resetCode and newPassword provided, perform reset
    if (resetCode && newPassword) {
      if (resetCode !== '123456') {
        return NextResponse.json({ error: 'Invalid verification code. Please use demo code 123456.' }, { status: 400 });
      }

      if (newPassword.length < 6) {
        return NextResponse.json({ error: 'New password must be at least 6 characters' }, { status: 400 });
      }

      const newHash = hashPassword(newPassword);
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, user.id);

      return NextResponse.json({
        success: true,
        message: 'Password reset successful! You can now log in with your new password.',
      });
    }

    // Otherwise initiate reset: return the demo OTP
    return NextResponse.json({
      success: true,
      message: 'Password reset code sent to your email (Demo OTP: 123456)',
      demoOtp: '123456',
    });
  } catch (error: any) {
    return NextResponse.json({ error: 'Error processing request: ' + error.message }, { status: 500 });
  }
}

