import { getDb } from './db';
import bcrypt from 'bcryptjs';

export function seedDatabase() {
  const db = getDb();

  // Check if already seeded
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount && userCount.count > 0) {
    console.log('Database already initialized with data.');
    return;
  }

  console.log('Seeding Modern Bus Booking System database...');

  // 1. Seed Users (Admin & Customer)
  const salt = bcrypt.genSaltSync(10);
  const adminPasswordHash = bcrypt.hashSync('admin123', salt);
  const userPasswordHash = bcrypt.hashSync('user123', salt);

  const insertUser = db.prepare(`
    INSERT INTO users (name, email, phone, password_hash, role)
    VALUES (?, ?, ?, ?, ?)
  `);

  insertUser.run('Admin Manager', 'admin@travellio.com', '+91 98765 43210', adminPasswordHash, 'admin');
  insertUser.run('Rahul Sharma', 'user@example.com', '+91 98980 12345', userPasswordHash, 'user');
  insertUser.run('Priya Patel', 'priya@example.com', '+91 97123 45678', userPasswordHash, 'user');

  // 2. Seed Bus Operators
  const insertOperator = db.prepare(`
    INSERT INTO bus_operators (name, logo, rating, review_count, contact_phone, contact_email)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const opZingbus = insertOperator.run('Zingbus Express', 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=100&auto=format&fit=crop&q=80', 4.8, 412, '+91 80000 11111', 'support@zingbus.com');
  const opVrl = insertOperator.run('VRL Travels Multi-Axle', 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=100&auto=format&fit=crop&q=80', 4.7, 580, '+91 80000 22222', 'help@vrltravels.com');
  const opSRS = insertOperator.run('SRS Travels Royal', 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=100&auto=format&fit=crop&q=80', 4.6, 290, '+91 80000 33333', 'care@srstravels.com');
  const opGujarat = insertOperator.run('Gujarat Travels Gold', 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=100&auto=format&fit=crop&q=80', 4.5, 184, '+91 80000 44444', 'contact@gujarattravels.com');
  const opIntrCity = insertOperator.run('IntrCity SmartBus', 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=100&auto=format&fit=crop&q=80', 4.9, 830, '+91 80000 55555', 'assist@intrcity.com');

  // 3. Seed Bus Types
  const insertBusType = db.prepare(`
    INSERT INTO bus_types (name, category, is_ac, total_seats, has_upper_deck)
    VALUES (?, ?, ?, ?, ?)
  `);

  const typeVolvoSleeper = insertBusType.run('Volvo 9600 Multi-Axle AC Sleeper (2+1)', 'sleeper', 1, 30, 1);
  const typeScaniaSeater = insertBusType.run('Scania Metrolink Multi-Axle AC Seater (2+2)', 'seater', 1, 36, 0);
  const typeBharatBenz = insertBusType.run('BharatBenz Luxury AC Sleeper (2+1)', 'sleeper', 1, 30, 1);
  const typeNonAcSeater = insertBusType.run('Tata Starbus Non-AC Seater (2+2)', 'seater', 0, 40, 0);

  // 4. Seed Buses
  const insertBus = db.prepare(`
    INSERT INTO buses (operator_id, bus_type_id, bus_number, name, amenities, rating)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const bus1 = insertBus.run(
    opZingbus.lastInsertRowid,
    typeVolvoSleeper.lastInsertRowid,
    'GJ-01-ZB-9001',
    'Zingbus Diamond Club Volvo AC Sleeper',
    JSON.stringify(['High Speed Wi-Fi', 'Charging Points', 'Personal Blanket & Pillow', 'Mineral Water', 'Reading Lights', 'Emergency Exit', 'Live GPS Tracking']),
    4.9
  );

  const bus2 = insertBus.run(
    opVrl.lastInsertRowid,
    typeVolvoSleeper.lastInsertRowid,
    'KA-01-VR-4412',
    'VRL I-Shift Multi-Axle Premium Sleeper',
    JSON.stringify(['Charging Points', 'Water Bottle', 'Blanket', 'Reading Lights', 'Emergency Hammer', 'Live GPS Tracking']),
    4.7
  );

  const bus3 = insertBus.run(
    opIntrCity.lastInsertRowid,
    typeBharatBenz.lastInsertRowid,
    'DL-01-IC-7788',
    'IntrCity SmartBus Smart Lounge AC Sleeper',
    JSON.stringify(['High Speed Wi-Fi', 'AC & Air Purifier', 'Clean Restrooms', 'Charging Points', 'Infotainment Screen', 'CCTV Security', 'Mineral Water']),
    4.9
  );

  const bus4 = insertBus.run(
    opGujarat.lastInsertRowid,
    typeScaniaSeater.lastInsertRowid,
    'GJ-03-GT-5020',
    'Gujarat Royal Cruiser Scania AC Seater',
    JSON.stringify(['Push-back Seats', 'Charging Points', 'Water Bottle', 'Central TV', 'First Aid Box']),
    4.5
  );

  const bus5 = insertBus.run(
    opSRS.lastInsertRowid,
    typeVolvoSleeper.lastInsertRowid,
    'KA-05-SR-2022',
    'SRS Royal Class Executive AC Sleeper',
    JSON.stringify(['Individual AC Vents', 'Charging Ports', 'Water Bottle', 'Snack Pack', 'Live Tracking']),
    4.6
  );

  const bus6 = insertBus.run(
    opZingbus.lastInsertRowid,
    typeScaniaSeater.lastInsertRowid,
    'MH-02-ZB-3311',
    'Zingbus CityHopper AC Pushback Seater',
    JSON.stringify(['Push-back Seats', 'Individual USB Ports', 'Water Bottle', 'GPS Tracking']),
    4.8
  );

  // 5. Seed Seats for each bus
  // A helper to generate 30 seats for Sleeper buses (15 Lower, 15 Upper, 2+1 layout)
  const insertSeat = db.prepare(`
    INSERT INTO seats (bus_id, seat_number, deck, seat_type, row_idx, col_idx, is_window, is_ladies, price_multiplier)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  function generateSleeperSeats(busId: number | bigint) {
    // 5 rows, 3 berths per row (1 single left, 2 double right)
    for (let r = 1; r <= 5; r++) {
      // Lower deck
      const lLeft = `L${(r - 1) * 3 + 1}`;
      const lMid = `L${(r - 1) * 3 + 2}`;
      const lRight = `L${(r - 1) * 3 + 3}`;

      // Single left is always window
      insertSeat.run(busId, lLeft, 'lower', 'sleeper', r, 1, 1, 0, 1.05);
      // Double right: middle is aisle, right is window. Reserve row 1 right for ladies
      insertSeat.run(busId, lMid, 'lower', 'sleeper', r, 2, 0, r === 1 ? 1 : 0, 1.0);
      insertSeat.run(busId, lRight, 'lower', 'sleeper', r, 3, 1, r === 1 ? 1 : 0, 1.05);

      // Upper deck
      const uLeft = `U${(r - 1) * 3 + 1}`;
      const uMid = `U${(r - 1) * 3 + 2}`;
      const uRight = `U${(r - 1) * 3 + 3}`;

      insertSeat.run(busId, uLeft, 'upper', 'sleeper', r, 1, 1, 0, 1.1);
      insertSeat.run(busId, uMid, 'upper', 'sleeper', r, 2, 0, 0, 1.0);
      insertSeat.run(busId, uRight, 'upper', 'sleeper', r, 3, 1, 0, 1.1);
    }
  }

  function generateSeaterSeats(busId: number | bigint, rows: number = 9) {
    // 2+2 layout, 4 seats per row (A, B aisle C, D)
    for (let r = 1; r <= rows; r++) {
      insertSeat.run(busId, `${r}A`, 'lower', 'seater', r, 1, 1, 0, 1.05); // Window left
      insertSeat.run(busId, `${r}B`, 'lower', 'seater', r, 2, 0, r === 1 ? 1 : 0, 1.0);  // Aisle left (row 1 ladies)
      insertSeat.run(busId, `${r}C`, 'lower', 'seater', r, 3, 0, r === 1 ? 1 : 0, 1.0);  // Aisle right (row 1 ladies)
      insertSeat.run(busId, `${r}D`, 'lower', 'seater', r, 4, 1, 0, 1.05); // Window right
    }
  }

  generateSleeperSeats(bus1.lastInsertRowid);
  generateSleeperSeats(bus2.lastInsertRowid);
  generateSleeperSeats(bus3.lastInsertRowid);
  generateSeaterSeats(bus4.lastInsertRowid, 9);
  generateSleeperSeats(bus5.lastInsertRowid);
  generateSeaterSeats(bus6.lastInsertRowid, 9);

  // 6. Seed Routes (All Indian routes highlighted in prompt)
  const insertRoute = db.prepare(`
    INSERT INTO routes (source_city, destination_city, distance_km, duration_hours, is_popular, popular_image)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const r1 = insertRoute.run('Ahmedabad', 'Mumbai', 530, 8.5, 1, 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=600&auto=format&fit=crop&q=80');
  const r2 = insertRoute.run('Mumbai', 'Ahmedabad', 530, 8.5, 1, 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&auto=format&fit=crop&q=80');
  const r3 = insertRoute.run('Rajkot', 'Ahmedabad', 220, 4.0, 1, 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=600&auto=format&fit=crop&q=80');
  const r4 = insertRoute.run('Ahmedabad', 'Rajkot', 220, 4.0, 0, 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=600&auto=format&fit=crop&q=80');
  const r5 = insertRoute.run('Surat', 'Pune', 415, 7.5, 1, 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=600&auto=format&fit=crop&q=80');
  const r6 = insertRoute.run('Pune', 'Surat', 415, 7.5, 0, 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=600&auto=format&fit=crop&q=80');
  const r7 = insertRoute.run('Delhi', 'Jaipur', 280, 5.0, 1, 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=600&auto=format&fit=crop&q=80');
  const r8 = insertRoute.run('Jaipur', 'Delhi', 280, 5.0, 0, 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=600&auto=format&fit=crop&q=80');
  const r9 = insertRoute.run('Hyderabad', 'Bangalore', 570, 9.0, 1, 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=600&auto=format&fit=crop&q=80');
  const r10 = insertRoute.run('Bangalore', 'Hyderabad', 570, 9.0, 0, 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=600&auto=format&fit=crop&q=80');
  const r11 = insertRoute.run('Bangalore', 'Chennai', 350, 6.0, 1, 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=600&auto=format&fit=crop&q=80');
  const r12 = insertRoute.run('Mumbai', 'Goa', 590, 11.0, 1, 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&auto=format&fit=crop&q=80');

  // 7. Seed Boarding & Dropping Points
  const insertBoarding = db.prepare(`
    INSERT INTO boarding_points (route_id, location_name, landmark, time_offset_minutes)
    VALUES (?, ?, ?, ?)
  `);
  const insertDropping = db.prepare(`
    INSERT INTO dropping_points (route_id, location_name, landmark, time_offset_minutes)
    VALUES (?, ?, ?, ?)
  `);

  // Ahmedabad to Mumbai Boarding
  insertBoarding.run(r1.lastInsertRowid, 'Paldi Cross Road', 'Opposite Mahavir Complex', 0);
  insertBoarding.run(r1.lastInsertRowid, 'Geeta Mandir Bus Stand', 'Near Platform 3', 20);
  insertBoarding.run(r1.lastInsertRowid, 'C.T.M. Express Highway', 'Below Flyover Toll Plaza', 45);

  // Ahmedabad to Mumbai Dropping
  insertDropping.run(r1.lastInsertRowid, 'Borivali East', 'National Park Bridge Ending', 480);
  insertDropping.run(r1.lastInsertRowid, 'Andheri East', 'Near Bisleri Flyover', 510);
  insertDropping.run(r1.lastInsertRowid, 'Dadar TT Circle', 'Near Swami Narayan Temple', 540);

  // Rajkot to Ahmedabad
  insertBoarding.run(r3.lastInsertRowid, 'Greenland Chokdi', 'Near Honest Restaurant', 0);
  insertBoarding.run(r3.lastInsertRowid, 'Madhapar Chokdi', 'Near Reliance Petrol Pump', 20);
  insertDropping.run(r3.lastInsertRowid, 'Ujala Circle Sarkhej', 'Below Highway Bridge', 210);
  insertDropping.run(r3.lastInsertRowid, 'Paldi Travellio Lounge', 'Near State Bank', 240);

  // Surat to Pune
  insertBoarding.run(r5.lastInsertRowid, 'Kamrej Char Rasta', 'Near Toll Plaza Gate 2', 0);
  insertBoarding.run(r5.lastInsertRowid, 'Kadodara Chokdi', 'Under Highway Flyover', 25);
  insertDropping.run(r5.lastInsertRowid, 'Wakad Bypass', 'Near Ginger Hotel', 420);
  insertDropping.run(r5.lastInsertRowid, 'Swargate Bus Stand', 'Near Laxmi Road Corner', 450);

  // Delhi to Jaipur
  insertBoarding.run(r7.lastInsertRowid, 'Kashmiri Gate ISBT', 'Metro Gate No. 1', 0);
  insertBoarding.run(r7.lastInsertRowid, 'Dhaula Kuan', 'Metro Station Bus Stand', 35);
  insertBoarding.run(r7.lastInsertRowid, 'IFFCO Chowk Gurgaon', 'Near Flyover Exit', 60);
  insertDropping.run(r7.lastInsertRowid, 'Sindhi Camp Bus Station', 'Near Metro Pillar 24', 280);
  insertDropping.run(r7.lastInsertRowid, 'Narayan Singh Circle', 'City Palace Road', 300);

  // Hyderabad to Bangalore
  insertBoarding.run(r9.lastInsertRowid, 'Ameerpet Metro Station', 'Near Pillar 1042', 0);
  insertBoarding.run(r9.lastInsertRowid, 'Mehdipatnam', 'Pillar No. 42 PVNR Expressway', 30);
  insertBoarding.run(r9.lastInsertRowid, 'Shamshabad Airport Toll', 'Toll Gate Approach', 60);
  insertDropping.run(r9.lastInsertRowid, 'Hebbal Flyover', 'Below Esteem Mall', 510);
  insertDropping.run(r9.lastInsertRowid, 'Majestic KBS', 'Near Platform 2', 540);
  insertDropping.run(r9.lastInsertRowid, 'Electronic City Toll', 'Near Infosys Gate 1', 570);

  // 8. Seed Schedules (For multiple dates spanning today and next 14 days)
  const insertSchedule = db.prepare(`
    INSERT INTO bus_schedules (bus_id, route_id, journey_date, departure_time, arrival_time, base_price, sleeper_price, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const today = new Date();
  const dates: string[] = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    dates.push(d.toISOString().split('T')[0]);
  }

  // Helper to schedule bus on route
  const busesList = [
    bus1.lastInsertRowid,
    bus2.lastInsertRowid,
    bus3.lastInsertRowid,
    bus4.lastInsertRowid,
    bus5.lastInsertRowid,
    bus6.lastInsertRowid
  ];

  const scheduleIds: number[] = [];

  dates.forEach((dateStr) => {
    // Route 1: Ahmedabad -> Mumbai (Multiple buses: morning, evening, night)
    const s1 = insertSchedule.run(bus1.lastInsertRowid, r1.lastInsertRowid, dateStr, '21:00', '05:30', 950, 1350, 'scheduled');
    const s2 = insertSchedule.run(bus2.lastInsertRowid, r1.lastInsertRowid, dateStr, '22:30', '07:00', 890, 1250, 'scheduled');
    const s3 = insertSchedule.run(bus4.lastInsertRowid, r1.lastInsertRowid, dateStr, '07:00', '15:30', 650, null, 'scheduled');

    // Route 3: Rajkot -> Ahmedabad
    const s4 = insertSchedule.run(bus4.lastInsertRowid, r3.lastInsertRowid, dateStr, '06:00', '10:00', 350, null, 'scheduled');
    const s5 = insertSchedule.run(bus1.lastInsertRowid, r3.lastInsertRowid, dateStr, '16:00', '20:00', 450, 650, 'scheduled');

    // Route 5: Surat -> Pune
    const s6 = insertSchedule.run(bus5.lastInsertRowid, r5.lastInsertRowid, dateStr, '22:00', '05:30', 850, 1150, 'scheduled');

    // Route 7: Delhi -> Jaipur
    const s7 = insertSchedule.run(bus3.lastInsertRowid, r7.lastInsertRowid, dateStr, '06:30', '11:30', 550, 750, 'scheduled');
    const s8 = insertSchedule.run(bus3.lastInsertRowid, r7.lastInsertRowid, dateStr, '23:00', '04:00', 650, 950, 'scheduled');

    // Route 9: Hyderabad -> Bangalore
    const s9 = insertSchedule.run(bus2.lastInsertRowid, r9.lastInsertRowid, dateStr, '20:30', '05:30', 990, 1450, 'scheduled');
    const s10 = insertSchedule.run(bus5.lastInsertRowid, r9.lastInsertRowid, dateStr, '22:00', '07:00', 950, 1380, 'scheduled');

    // Route 12: Mumbai -> Goa
    const s11 = insertSchedule.run(bus1.lastInsertRowid, r12.lastInsertRowid, dateStr, '19:00', '06:00', 1200, 1750, 'scheduled');

    scheduleIds.push(Number(s1.lastInsertRowid));
  });

  // 9. Pre-seed a few booked seats for the first schedule so realistic seats appear booked
  const insertBookedSeat = db.prepare(`
    INSERT INTO booked_seats (schedule_id, seat_number, booking_id)
    VALUES (?, ?, ?)
  `);

  const insertBooking = db.prepare(`
    INSERT INTO bookings (
      booking_id, user_id, schedule_id, boarding_point_id, dropping_point_id,
      contact_name, contact_email, contact_phone, total_amount, discount_amount, final_amount,
      coupon_code, booking_status, payment_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertPassenger = db.prepare(`
    INSERT INTO passengers (booking_id, seat_number, seat_deck, full_name, age, gender)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const insertPayment = db.prepare(`
    INSERT INTO payments (booking_id, payment_method, transaction_id, amount, status, simulated_meta)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  if (scheduleIds.length > 0) {
    const demoScheduleId = scheduleIds[0];
    
    // Existing Booking 1
    const b1 = insertBooking.run(
      'TRV-2026-90812',
      2, // Rahul Sharma
      demoScheduleId,
      1, // Paldi
      1, // Borivali
      'Rahul Sharma',
      'user@example.com',
      '+91 98980 12345',
      2700,
      250,
      2450,
      'FIRSTBUS',
      'confirmed',
      'completed'
    );
    const booking1Id = b1.lastInsertRowid;

    insertPassenger.run(booking1Id, 'L1', 'lower', 'Rahul Sharma', 29, 'Male');
    insertPassenger.run(booking1Id, 'L2', 'lower', 'Sneha Sharma', 27, 'Female');
    insertBookedSeat.run(demoScheduleId, 'L1', booking1Id);
    insertBookedSeat.run(demoScheduleId, 'L2', booking1Id);
    insertPayment.run(booking1Id, 'upi', 'TXN-UPI-98439281', 2450, 'success', 'user@okaxis');

    // Also mark a couple more seats as occupied (L7, U4)
    insertBookedSeat.run(demoScheduleId, 'L7', null);
    insertBookedSeat.run(demoScheduleId, 'U4', null);
  }

  // 10. Seed Discount Coupons
  const insertCoupon = db.prepare(`
    INSERT INTO coupons (code, discount_percent, max_discount, min_booking_amount, valid_until, is_active, description)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  insertCoupon.run('FIRSTBUS', 20, 250, 400, '2027-12-31', 1, 'Get 20% off up to ₹250 on your first booking');
  insertCoupon.run('TRAVELINDIA', 15, 200, 500, '2027-12-31', 1, 'Special 15% discount on all intercity express routes');
  insertCoupon.run('FESTIVE100', 10, 100, 700, '2027-12-31', 1, 'Flat ₹100 instant discount on bookings above ₹700');
  insertCoupon.run('WEEKEND', 10, 150, 300, '2027-12-31', 1, 'Weekend getaway special 10% off');

  // 11. Seed Reviews
  const insertReview = db.prepare(`
    INSERT INTO reviews (user_id, bus_id, user_name, rating, comment, route_name)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertReview.run(2, bus1.lastInsertRowid, 'Rahul S.', 5, 'Cleanest sleeper cabin I have ever traveled in! Wi-Fi was fast and driving was super smooth.', 'Ahmedabad to Mumbai');
  insertReview.run(3, bus1.lastInsertRowid, 'Priya P.', 5, 'Safe and comfortable for solo female travelers. Charging point and reading lamp worked perfectly.', 'Ahmedabad to Mumbai');
  insertReview.run(null, bus2.lastInsertRowid, 'Vikram Mehta', 4, 'Punctual departure and arrival. Staff was courteous and provided neat blankets.', 'Ahmedabad to Mumbai');
  insertReview.run(null, bus3.lastInsertRowid, 'Amitabh S.', 5, 'IntrCity SmartBus is truly next level. Loved the lounge experience and onboard restroom.', 'Delhi to Jaipur');
  insertReview.run(null, bus5.lastInsertRowid, 'Kavita Rao', 5, 'Great sleeper berth ergonomics. Slept peacefully through the entire night trip!', 'Hyderabad to Bangalore');

  // 12. Seed Notifications
  const insertNotification = db.prepare(`
    INSERT INTO notifications (user_id, title, message, type, is_read)
    VALUES (?, ?, ?, ?, ?)
  `);

  insertNotification.run(2, 'Booking Confirmed!', 'Your journey from Ahmedabad to Mumbai on Zingbus Diamond Club is confirmed. Booking ID: TRV-2026-90812.', 'booking', 0);
  insertNotification.run(2, 'Exclusive Offer', 'Use coupon code FIRSTBUS to get flat 20% OFF on your next journey!', 'promo', 1);

  console.log('Database seeding successfully completed with users, routes, buses, seats, and schedules!');
}

