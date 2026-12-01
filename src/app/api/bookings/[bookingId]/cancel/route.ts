import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function POST(req: Request, { params }: { params: { bookingId: string } }) {
  const db = getDb();

  try {
    const bookingCode = params.bookingId;
    const { reason } = await req.json().catch(() => ({ reason: 'Passenger requested cancellation' }));

    const booking = db.prepare(`
      SELECT id, schedule_id, user_id, final_amount, booking_status
      FROM bookings
      WHERE booking_id = ?
    `).get(bookingCode) as any;

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    if (booking.booking_status === 'cancelled') {
      return NextResponse.json({ error: 'This booking has already been cancelled.' }, { status: 400 });
    }

    // Cancellation policy: 90% refund simulation (10% standard processing fee)
    const refundAmount = Math.round(booking.final_amount * 0.9);

    db.exec('BEGIN IMMEDIATE;');

    try {
      // 1. Update booking status
      db.prepare(`
        UPDATE bookings
        SET booking_status = 'cancelled',
            payment_status = 'refunded',
            cancellation_reason = ?,
            cancelled_at = datetime('now'),
            refund_amount = ?
        WHERE id = ?
      `).run(reason || 'Passenger cancellation', refundAmount, booking.id);

      // 2. Release seats in booked_seats
      db.prepare(`
        DELETE FROM booked_seats
        WHERE schedule_id = ? AND booking_id = ?
      `).run(booking.schedule_id, booking.id);

      // 3. Update payment status
      db.prepare(`
        UPDATE payments
        SET status = 'refunded'
        WHERE booking_id = ?
      `).run(booking.id);

      // 4. Send notification if user exists
      if (booking.user_id) {
        db.prepare(`
          INSERT INTO notifications (user_id, title, message, type)
          VALUES (?, 'Booking Cancelled', ?, 'cancellation')
        `).run(
          booking.user_id,
          `Booking ${bookingCode} has been cancelled. Simulated refund of ₹${refundAmount} has been initiated.`
        );
      }

      db.exec('COMMIT;');

      return NextResponse.json({
        success: true,
        message: `Booking successfully cancelled. Refund of ₹${refundAmount} processed.`,
        refundAmount,
      });
    } catch (txnErr: any) {
      db.exec('ROLLBACK;');
      return NextResponse.json({ error: 'Cancellation failed: ' + txnErr.message }, { status: 500 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

