import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

interface PassengerInput {
  fullName: string;
  age: number;
  gender: string;
  seatNumber: string;
}

export async function POST(req: Request) {
  const db = getDb();

  try {
    const body = await req.json();
    const {
      scheduleId,
      seatNumbers, // Array of strings e.g. ['L1', 'L2']
      boardingPointId,
      droppingPointId,
      contactName,
      contactEmail,
      contactPhone,
      passengers, // Array of PassengerInput
      paymentMethod, // 'upi' | 'credit_card' | 'debit_card' | 'counter'
      couponCode,
      simulatedPaymentMeta,
    } = body;

    // Validation
    if (!scheduleId || !seatNumbers || seatNumbers.length === 0) {
      return NextResponse.json({ error: 'Schedule and seat selection required' }, { status: 400 });
    }

    if (!contactName || !contactEmail || !contactPhone) {
      return NextResponse.json({ error: 'Contact details are required' }, { status: 400 });
    }

    if (!passengers || passengers.length !== seatNumbers.length) {
      return NextResponse.json({ error: 'Passenger details must match number of selected seats' }, { status: 400 });
    }

    // Get current logged in user if available
    const currentUser = await getCurrentUser();
    const userId = currentUser ? currentUser.id : null;

    // Fetch schedule and seat pricing
    const schedule = db.prepare(`
      SELECT s.id, s.base_price, s.sleeper_price, s.bus_id, r.source_city, r.destination_city
      FROM bus_schedules s
      JOIN routes r ON s.route_id = r.id
      WHERE s.id = ? AND s.status = 'scheduled'
    `).get(scheduleId) as any;

    if (!schedule) {
      return NextResponse.json({ error: 'Schedule is not available' }, { status: 404 });
    }

    // Fetch seat multipliers
    const placeholders = seatNumbers.map(() => '?').join(',');
    const seatsInDb = db.prepare(`
      SELECT seat_number, deck, seat_type, price_multiplier
      FROM seats
      WHERE bus_id = ? AND seat_number IN (${placeholders})
    `).all(schedule.bus_id, ...seatNumbers) as any[];

    if (seatsInDb.length !== seatNumbers.length) {
      return NextResponse.json({ error: 'One or more invalid seat numbers' }, { status: 400 });
    }

    // Calculate total fare
    let totalFare = 0;
    const seatMap = new Map<string, any>();
    seatsInDb.forEach((s) => {
      seatMap.set(s.seat_number, s);
      const base = s.seat_type === 'sleeper' && schedule.sleeper_price ? schedule.sleeper_price : schedule.base_price;
      const fare = Math.round(base * (s.price_multiplier || 1.0));
      totalFare += fare;
    });

    // Check Coupon
    let discountAmount = 0;
    if (couponCode) {
      const coupon = db.prepare(`
        SELECT code, discount_percent, max_discount, min_booking_amount, is_active
        FROM coupons
        WHERE UPPER(code) = UPPER(?) AND is_active = 1
      `).get(couponCode.trim()) as any;

      if (coupon && totalFare >= coupon.min_booking_amount) {
        const disc = Math.round((totalFare * coupon.discount_percent) / 100);
        discountAmount = Math.min(disc, coupon.max_discount);
      }
    }

    const finalFare = Math.max(0, totalFare - discountAmount);

    // ==========================================
    // ATOMIC ACID TRANSACTION TO PREVENT DOUBLE BOOKING
    // ==========================================
    db.exec('BEGIN IMMEDIATE;');

    try {
      // 1. Check if any seat is already booked for this schedule
      const alreadyBooked = db.prepare(`
        SELECT seat_number
        FROM booked_seats
        WHERE schedule_id = ? AND seat_number IN (${placeholders})
      `).all(scheduleId, ...seatNumbers) as { seat_number: string }[];

      if (alreadyBooked.length > 0) {
        db.exec('ROLLBACK;');
        const conflictSeats = alreadyBooked.map((b) => b.seat_number).join(', ');
        return NextResponse.json(
          {
            error: `Seat(s) ${conflictSeats} were just booked by another traveler. Please select other seats.`,
          },
          { status: 409 }
        );
      }

      // 2. Generate unique booking ID: TRV-YYYY-RANDOM
      const randomSuffix = Math.floor(10000 + Math.random() * 90000);
      const bookingCode = `TRV-${new Date().getFullYear()}-${randomSuffix}`;

      // 3. Insert Booking
      const insertBookingStmt = db.prepare(`
        INSERT INTO bookings (
          booking_id, user_id, schedule_id, boarding_point_id, dropping_point_id,
          contact_name, contact_email, contact_phone, total_amount, discount_amount,
          final_amount, coupon_code, booking_status, payment_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', 'completed')
      `);

      const bookingRes = insertBookingStmt.run(
        bookingCode,
        userId,
        scheduleId,
        boardingPointId || null,
        droppingPointId || null,
        contactName.trim(),
        contactEmail.toLowerCase().trim(),
        contactPhone.trim(),
        totalFare,
        discountAmount,
        finalFare,
        couponCode || null
      );

      const newBookingRowId = Number(bookingRes.lastInsertRowid);

      // 4. Insert Passengers
      const insertPassengerStmt = db.prepare(`
        INSERT INTO passengers (booking_id, seat_number, seat_deck, full_name, age, gender)
        VALUES (?, ?, ?, ?, ?, ?)
      `);

      for (const p of passengers) {
        const seatObj = seatMap.get(p.seatNumber);
        insertPassengerStmt.run(
          newBookingRowId,
          p.seatNumber,
          seatObj?.deck || 'lower',
          p.fullName.trim(),
          Number(p.age),
          p.gender
        );
      }

      // 5. Lock seats into booked_seats table
      const insertBookedSeatStmt = db.prepare(`
        INSERT INTO booked_seats (schedule_id, seat_number, booking_id)
        VALUES (?, ?, ?)
      `);

      for (const sNum of seatNumbers) {
        insertBookedSeatStmt.run(scheduleId, sNum, newBookingRowId);
      }

      // 6. Insert Payment Record
      const txnId = `TXN-${(paymentMethod || 'PAY').toUpperCase()}-${Date.now().toString().slice(-8)}`;
      const insertPaymentStmt = db.prepare(`
        INSERT INTO payments (booking_id, payment_method, transaction_id, amount, status, simulated_meta)
        VALUES (?, ?, ?, ?, 'success', ?)
      `);

      insertPaymentStmt.run(
        newBookingRowId,
        paymentMethod || 'upi',
        txnId,
        finalFare,
        simulatedPaymentMeta ? JSON.stringify(simulatedPaymentMeta) : 'Simulation completed'
      );

      // 7. Insert Notification for user if logged in
      if (userId) {
        db.prepare(`
          INSERT INTO notifications (user_id, title, message, type)
          VALUES (?, 'Booking Confirmed!', ?, 'booking')
        `).run(
          userId,
          `Your trip from ${schedule.source_city} to ${schedule.destination_city} is confirmed. Booking ID: ${bookingCode}`
        );
      }

      // COMMIT TRANSACTION
      db.exec('COMMIT;');

      return NextResponse.json({
        success: true,
        bookingId: bookingCode,
        bookingDbId: newBookingRowId,
        message: 'Booking confirmed successfully!',
      });
    } catch (txnError: any) {
      db.exec('ROLLBACK;');
      console.error('Transaction rollback error:', txnError);
      return NextResponse.json({ error: 'Failed to process booking: ' + txnError.message }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Booking API error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

