import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(req: Request, { params }: { params: { bookingId: string } }) {
  try {
    const bookingCode = params.bookingId;
    if (!bookingCode) {
      return NextResponse.json({ error: 'Booking code required' }, { status: 400 });
    }

    const db = getDb();

    // 1. Fetch booking header
    const booking = db.prepare(`
      SELECT 
        b.id,
        b.booking_id,
        b.user_id,
        b.schedule_id,
        b.contact_name,
        b.contact_email,
        b.contact_phone,
        b.total_amount,
        b.discount_amount,
        b.final_amount,
        b.coupon_code,
        b.booking_status,
        b.payment_status,
        b.cancellation_reason,
        b.cancelled_at,
        b.refund_amount,
        b.created_at,
        s.journey_date,
        s.departure_time,
        s.arrival_time,
        bus.name as bus_name,
        bus.bus_number,
        bus.rating as bus_rating,
        bt.name as bus_type_name,
        bt.category as bus_type_category,
        op.name as operator_name,
        op.logo as operator_logo,
        op.contact_phone as operator_phone,
        r.source_city,
        r.destination_city,
        r.distance_km,
        r.duration_hours,
        bp.location_name as boarding_name,
        bp.landmark as boarding_landmark,
        bp.time_offset_minutes as boarding_offset,
        dp.location_name as dropping_name,
        dp.landmark as dropping_landmark,
        dp.time_offset_minutes as dropping_offset
      FROM bookings b
      JOIN bus_schedules s ON b.schedule_id = s.id
      JOIN buses bus ON s.bus_id = bus.id
      JOIN bus_types bt ON bus.bus_type_id = bt.id
      JOIN bus_operators op ON bus.operator_id = op.id
      JOIN routes r ON s.route_id = r.id
      LEFT JOIN boarding_points bp ON b.boarding_point_id = bp.id
      LEFT JOIN dropping_points dp ON b.dropping_point_id = dp.id
      WHERE b.booking_id = ?
    `).get(bookingCode) as any;

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // 2. Fetch passengers
    const passengers = db.prepare(`
      SELECT id, seat_number, seat_deck, full_name, age, gender
      FROM passengers
      WHERE booking_id = ?
      ORDER BY id ASC
    `).all(booking.id);

    // 3. Fetch payment record
    const payment = db.prepare(`
      SELECT payment_method, transaction_id, amount, status, simulated_meta, created_at
      FROM payments
      WHERE booking_id = ?
      LIMIT 1
    `).get(booking.id);

    return NextResponse.json({
      success: true,
      booking: {
        ...booking,
        passengers,
        payment,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

