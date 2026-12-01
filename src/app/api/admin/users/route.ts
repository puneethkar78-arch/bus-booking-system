import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const users = db.prepare(`
      SELECT 
        u.id,
        u.name,
        u.email,
        u.phone,
        u.role,
        u.created_at,
        (
          SELECT COUNT(*)
          FROM bookings b
          WHERE b.user_id = u.id
        ) as total_bookings,
        (
          SELECT COALESCE(SUM(b.final_amount), 0)
          FROM bookings b
          WHERE b.user_id = u.id AND b.booking_status = 'confirmed'
        ) as total_spent
      FROM users u
      ORDER BY u.id ASC
    `).all();

    return NextResponse.json({ success: true, users });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

