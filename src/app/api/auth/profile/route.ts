import { NextResponse } from 'next/server';
import { getCurrentUser, hashPassword, signToken, COOKIE_NAME } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function PUT(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { name, phone, currentPassword, newPassword } = body;

    const db = getDb();

    // If changing password, verify old password
    if (newPassword) {
      if (!currentPassword) {
        return NextResponse.json({ error: 'Current password is required to set new password' }, { status: 400 });
      }

      const dbUser = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id) as any;
      const bcrypt = require('bcryptjs');
      if (!bcrypt.compareSync(currentPassword, dbUser.password_hash)) {
        return NextResponse.json({ error: 'Current password does not match' }, { status: 400 });
      }

      const newHash = hashPassword(newPassword);
      db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(newHash, user.id);
    }

    // Update name and phone if provided
    const updatedName = name?.trim() || user.name;
    const updatedPhone = phone?.trim() || user.phone;

    db.prepare('UPDATE users SET name = ?, phone = ? WHERE id = ?').run(updatedName, updatedPhone, user.id);

    const updatedUser = {
      ...user,
      name: updatedName,
      phone: updatedPhone,
    };

    const token = signToken(updatedUser);
    const response = NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser,
    });

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to update profile: ' + error.message }, { status: 500 });
  }
}

