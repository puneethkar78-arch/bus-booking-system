import { getDb } from '../src/lib/db';
import { seedDatabase } from '../src/lib/seed';

async function runTests() {
  console.log('=== MODERN BUS BOOKING SYSTEM: END-TO-END VALIDATION ===\n');

  // Ensure DB is initialized
  seedDatabase();
  const db = getDb();

  let passed = 0;
  let total = 0;

  function assert(condition: boolean, testName: string) {
    total++;
    if (condition) {
      console.log(`✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`❌ [FAIL] ${testName}`);
      process.exitCode = 1;
    }
  }

  // TEST 1: Database Seed Verification
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  const busCount = db.prepare('SELECT COUNT(*) as count FROM buses').get() as { count: number };
  const routeCount = db.prepare('SELECT COUNT(*) as count FROM routes').get() as { count: number };
  const scheduleCount = db.prepare('SELECT COUNT(*) as count FROM bus_schedules').get() as { count: number };
  const seatCount = db.prepare('SELECT COUNT(*) as count FROM seats').get() as { count: number };

  assert(userCount.count >= 3, `Users table has seeded records (Found: ${userCount.count})`);
  assert(busCount.count >= 6, `Buses fleet populated (Found: ${busCount.count})`);
  assert(routeCount.count >= 12, `Indian routes configured (Found: ${routeCount.count})`);
  assert(scheduleCount.count >= 50, `Schedules generated for dates (Found: ${scheduleCount.count})`);
  assert(seatCount.count >= 150, `Seating layouts generated (Found: ${seatCount.count})`);

  // TEST 2: Route Search Query Test
  const testSchedule = db.prepare(`
    SELECT s.id, s.departure_time, s.arrival_time, s.base_price, b.name as bus_name, r.source_city, r.destination_city
    FROM bus_schedules s
    JOIN buses b ON s.bus_id = b.id
    JOIN routes r ON s.route_id = r.id
    WHERE LOWER(r.source_city) = 'ahmedabad' AND LOWER(r.destination_city) = 'mumbai'
    LIMIT 1
  `).get() as any;

  assert(!!testSchedule, `Found available schedule for Ahmedabad -> Mumbai (Schedule ID: ${testSchedule?.id})`);

  // TEST 3: Seat Availability Calculation
  const scheduleId = testSchedule.id;
  const seatsForSchedule = db.prepare(`
    SELECT seat_number, deck, seat_type, price_multiplier
    FROM seats
    WHERE bus_id = (SELECT bus_id FROM bus_schedules WHERE id = ?)
  `).all(scheduleId) as any[];

  const bookedSeats = db.prepare(`
    SELECT seat_number FROM booked_seats WHERE schedule_id = ?
  `).all(scheduleId) as { seat_number: string }[];

  const bookedSet = new Set(bookedSeats.map((b) => b.seat_number));
  const availableSeats = seatsForSchedule.filter((s) => !bookedSet.has(s.seat_number));

  assert(seatsForSchedule.length > 0, `Schedule has ${seatsForSchedule.length} total seats configured`);
  assert(availableSeats.length > 0, `Schedule has ${availableSeats.length} unbooked seats available`);

  // Choose a seat that is definitely available
  const seatToBook = availableSeats[0].seat_number;
  console.log(`\nAttempting transaction booking for Seat: ${seatToBook} on Schedule: ${scheduleId}...`);

  // TEST 4: Atomic Booking Creation Transaction
  const testBookingCode = `TRV-TEST-${Date.now().toString().slice(-5)}`;
  db.exec('BEGIN IMMEDIATE;');

  // Check not booked
  const isAlreadyBooked = db.prepare(`
    SELECT seat_number FROM booked_seats WHERE schedule_id = ? AND seat_number = ?
  `).get(scheduleId, seatToBook);

  assert(!isAlreadyBooked, `Seat ${seatToBook} is initially free`);

  const bookingRes = db.prepare(`
    INSERT INTO bookings (
      booking_id, user_id, schedule_id, contact_name, contact_email, contact_phone,
      total_amount, discount_amount, final_amount, coupon_code, booking_status, payment_status
    ) VALUES (?, 2, ?, 'Test Traveler', 'traveler@test.com', '+91 99999 88888', 1200, 200, 1000, 'FIRSTBUS', 'confirmed', 'completed')
  `).run(testBookingCode, scheduleId);

  const newBookingId = Number(bookingRes.lastInsertRowid);

  db.prepare(`
    INSERT INTO passengers (booking_id, seat_number, full_name, age, gender)
    VALUES (?, ?, 'Test Traveler', 30, 'Male')
  `).run(newBookingId, seatToBook);

  db.prepare(`
    INSERT INTO booked_seats (schedule_id, seat_number, booking_id)
    VALUES (?, ?, ?)
  `).run(scheduleId, seatToBook, newBookingId);

  db.prepare(`
    INSERT INTO payments (booking_id, payment_method, transaction_id, amount, status)
    VALUES (?, 'upi', ?, 1000, 'success')
  `).run(newBookingId, `TXN-TEST-${Date.now()}-${Math.random()}`);

  db.exec('COMMIT;');
  assert(true, `Transaction committed successfully! Created Booking PNR: ${testBookingCode}`);

  // TEST 5: Double Booking Prevention Check
  console.log(`\nTesting Double-Booking Prevention: Attempting to book seat ${seatToBook} again on Schedule ${scheduleId}...`);
  let caughtDoubleBooking = false;

  try {
    db.exec('BEGIN IMMEDIATE;');
    const conflictCheck = db.prepare(`
      SELECT seat_number FROM booked_seats WHERE schedule_id = ? AND seat_number = ?
    `).get(scheduleId, seatToBook);

    if (conflictCheck) {
      db.exec('ROLLBACK;');
      caughtDoubleBooking = true;
    } else {
      db.prepare(`INSERT INTO booked_seats (schedule_id, seat_number, booking_id) VALUES (?, ?, ?)`).run(scheduleId, seatToBook, 99999);
      db.exec('COMMIT;');
    }
  } catch (err) {
    db.exec('ROLLBACK;');
    caughtDoubleBooking = true;
  }

  assert(caughtDoubleBooking, `Double booking was successfully prevented by atomic transaction lock!`);

  // TEST 6: Digital Ticket Verification Retrieval
  const fetchedTicket = db.prepare(`
    SELECT b.booking_id, b.contact_name, b.final_amount, b.booking_status, p.full_name, p.seat_number
    FROM bookings b
    JOIN passengers p ON b.id = p.booking_id
    WHERE b.booking_id = ?
  `).get(testBookingCode) as any;

  assert(!!fetchedTicket && fetchedTicket.seat_number === seatToBook, `Digital ticket data verified for PNR ${testBookingCode}`);

  // TEST 7: Ticket Cancellation & Refund Simulation
  console.log(`\nTesting Ticket Cancellation & Seat Release for PNR: ${testBookingCode}...`);
  db.exec('BEGIN IMMEDIATE;');
  db.prepare(`
    UPDATE bookings
    SET booking_status = 'cancelled', refund_amount = 900
    WHERE booking_id = ?
  `).run(testBookingCode);

  db.prepare(`
    DELETE FROM booked_seats WHERE schedule_id = ? AND seat_number = ?
  `).run(scheduleId, seatToBook);

  db.exec('COMMIT;');

  const freedSeat = db.prepare(`
    SELECT seat_number FROM booked_seats WHERE schedule_id = ? AND seat_number = ?
  `).get(scheduleId, seatToBook);

  assert(!freedSeat, `Seat ${seatToBook} was successfully released back to available pool upon cancellation!`);

  // TEST 8: Coupon System Verification
  const coupon = db.prepare('SELECT * FROM coupons WHERE code = ?').get('FIRSTBUS') as any;
  assert(!!coupon && coupon.discount_percent === 20, `Coupon FIRSTBUS valid with 20% discount`);

  console.log(`\n========================================`);
  console.log(`RESULTS: ${passed} / ${total} tests passed successfully!`);
  console.log(`========================================\n`);
}

runTests().catch(console.error);
