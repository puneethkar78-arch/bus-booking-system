import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const guestEmail = searchParams.get('email');

    const currentUser = await getCurrentUser();
    const db = getDb();

    let query = `
      SELECT 
        b.id,
        b.booking_id,
        b.user_id,
        b.contact_name,
        b.contact_email,
        b.contact_phone,
        b.total_amount,
        b.discount_amount,
        b.final_amount,
        b.booking_status,
        b.payment_status,
        b.refund_amount,
        b.created_at,
        s.journey_date,
        s.departure_time,
        s.arrival_time,
        bus.name as bus_name,
        bus.bus_number,
        op.name as operator_name,
        op.logo as operator_logo,
        r.source_city,
        r.destination_city,
        r.duration_hours,
        (
          SELECT GROUP_CONCAT(p.seat_number, ', ')
          FROM passengers p
          WHERE p.booking_id = b.id
        ) as seats_list,
        (
          SELECT COUNT(*)
          FROM passengers p
          WHERE p.booking_id = b.id
        ) as passenger_count
      FROM bookings b
      JOIN bus_schedules s ON b.schedule_id = s.id
      JOIN buses bus ON s.bus_id = bus.id
      JOIN bus_operators op ON bus.operator_id = op.id
      JOIN routes r ON s.route_id = r.id
      WHERE 1=1
    `;

    const params: any[] = [];

    if (currentUser) {
      query += ` AND (b.user_id = ? OR LOWER(b.contact_email) = LOWER(?))`;
      params.push(currentUser.id, currentUser.email);
    } else if (guestEmail) {
      query += ` AND LOWER(b.contact_email) = LOWER(?)`;
      params.push(guestEmail);
    } else {
      // Default to demo user if not logged in
      query += ` AND b.user_id = 2`;
    }

    query += ` ORDER BY b.id DESC`;

    const bookings = db.prepare(query).all(...params) as any[];

    // Categorize
    const today = new Date().toISOString().split('T')[0];
    const upcoming = bookings.filter((b) => b.journey_date >= today && b.booking_status === 'confirmed');
    const past = bookings.filter((b) => b.journey_date < today && b.booking_status === 'confirmed');
    const cancelled = bookings.filter((b) => b.booking_status === 'cancelled');

    return NextResponse.json({
      success: true,
      all: bookings,
      upcoming,
      past,
      cancelled,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
