import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('q')?.trim();

    const db = getDb();
    let query = `
      SELECT 
        b.id,
        b.booking_id,
        b.contact_name,
        b.contact_email,
        b.contact_phone,
        b.total_amount,
        b.discount_amount,
        b.final_amount,
        b.coupon_code,
        b.booking_status,
        b.payment_status,
        b.created_at,
        s.journey_date,
        s.departure_time,
        bus.name as bus_name,
        bus.bus_number,
        op.name as operator_name,
        r.source_city,
        r.destination_city,
        (
          SELECT GROUP_CONCAT(p.seat_number, ', ')
          FROM passengers p
          WHERE p.booking_id = b.id
        ) as seats,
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
    if (search) {
      query += ` AND (LOWER(b.booking_id) LIKE LOWER(?) OR LOWER(b.contact_name) LIKE LOWER(?) OR LOWER(b.contact_email) LIKE LOWER(?))`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ` ORDER BY b.id DESC LIMIT 100`;

    const bookings = db.prepare(query).all(...params);

    return NextResponse.json({ success: true, bookings });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
