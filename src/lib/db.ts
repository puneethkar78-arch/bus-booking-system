import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

const DB_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const DB_PATH = path.join(DB_DIR, 'bus_booking.db');

// Singleton database connection across hot reloads
const globalForDb = globalThis as unknown as {
  _sqliteDb?: DatabaseSync;
};

export function getDb(): DatabaseSync {
  if (!globalForDb._sqliteDb) {
    const db = new DatabaseSync(DB_PATH);
    
    // Enable WAL mode for high performance concurrent reads and writes
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA foreign_keys = ON;');
    db.exec('PRAGMA busy_timeout = 5000;');

    initSchema(db);
    globalForDb._sqliteDb = db;
  }

  return globalForDb._sqliteDb;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    -- Users table
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      avatar TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Bus Operators table
    CREATE TABLE IF NOT EXISTS bus_operators (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      logo TEXT,
      rating REAL DEFAULT 4.5,
      review_count INTEGER DEFAULT 80,
      contact_phone TEXT,
      contact_email TEXT
    );

    -- Bus Types
    CREATE TABLE IF NOT EXISTS bus_types (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'sleeper', -- 'sleeper', 'seater', 'mixed'
      is_ac INTEGER NOT NULL DEFAULT 1,
      total_seats INTEGER NOT NULL,
      has_upper_deck INTEGER NOT NULL DEFAULT 0
    );

    -- Buses Fleet
    CREATE TABLE IF NOT EXISTS buses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      operator_id INTEGER NOT NULL REFERENCES bus_operators(id) ON DELETE CASCADE,
      bus_type_id INTEGER NOT NULL REFERENCES bus_types(id) ON DELETE CASCADE,
      bus_number TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      amenities TEXT NOT NULL, -- JSON string array
      rating REAL DEFAULT 4.6,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Routes
    CREATE TABLE IF NOT EXISTS routes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source_city TEXT NOT NULL,
      destination_city TEXT NOT NULL,
      distance_km INTEGER NOT NULL,
      duration_hours REAL NOT NULL,
      is_popular INTEGER NOT NULL DEFAULT 0,
      popular_image TEXT
    );

    -- Boarding Points
    CREATE TABLE IF NOT EXISTS boarding_points (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      route_id INTEGER NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
      location_name TEXT NOT NULL,
      landmark TEXT,
      time_offset_minutes INTEGER NOT NULL DEFAULT 0
    );

    -- Dropping Points
    CREATE TABLE IF NOT EXISTS dropping_points (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      route_id INTEGER NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
      location_name TEXT NOT NULL,
      landmark TEXT,
      time_offset_minutes INTEGER NOT NULL DEFAULT 0
    );

    -- Bus Schedules
    CREATE TABLE IF NOT EXISTS bus_schedules (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bus_id INTEGER NOT NULL REFERENCES buses(id) ON DELETE CASCADE,
      route_id INTEGER NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
      journey_date TEXT NOT NULL, -- YYYY-MM-DD
      departure_time TEXT NOT NULL, -- HH:MM
      arrival_time TEXT NOT NULL, -- HH:MM
      base_price INTEGER NOT NULL,
      sleeper_price INTEGER,
      status TEXT NOT NULL DEFAULT 'scheduled'
    );

    -- Seats Layout
    CREATE TABLE IF NOT EXISTS seats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bus_id INTEGER NOT NULL REFERENCES buses(id) ON DELETE CASCADE,
      seat_number TEXT NOT NULL,
      deck TEXT NOT NULL DEFAULT 'lower', -- 'lower' or 'upper'
      seat_type TEXT NOT NULL DEFAULT 'seater', -- 'seater' or 'sleeper'
      row_idx INTEGER NOT NULL,
      col_idx INTEGER NOT NULL,
      is_window INTEGER NOT NULL DEFAULT 0,
      is_ladies INTEGER NOT NULL DEFAULT 0,
      price_multiplier REAL NOT NULL DEFAULT 1.0,
      UNIQUE(bus_id, deck, seat_number)
    );

    -- Bookings
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id TEXT UNIQUE NOT NULL,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      schedule_id INTEGER NOT NULL REFERENCES bus_schedules(id) ON DELETE CASCADE,
      boarding_point_id INTEGER REFERENCES boarding_points(id),
      dropping_point_id INTEGER REFERENCES dropping_points(id),
      contact_name TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      contact_phone TEXT NOT NULL,
      total_amount REAL NOT NULL,
      discount_amount REAL NOT NULL DEFAULT 0,
      final_amount REAL NOT NULL,
      coupon_code TEXT,
      booking_status TEXT NOT NULL DEFAULT 'confirmed', -- 'confirmed', 'cancelled'
      payment_status TEXT NOT NULL DEFAULT 'completed', -- 'completed', 'refunded'
      cancellation_reason TEXT,
      cancelled_at TEXT,
      refund_amount REAL DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Passengers
    CREATE TABLE IF NOT EXISTS passengers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      seat_number TEXT NOT NULL,
      seat_deck TEXT NOT NULL DEFAULT 'lower',
      full_name TEXT NOT NULL,
      age INTEGER NOT NULL,
      gender TEXT NOT NULL
    );

    -- Booked Seats (Atomic concurrency check table)
    CREATE TABLE IF NOT EXISTS booked_seats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      schedule_id INTEGER NOT NULL REFERENCES bus_schedules(id) ON DELETE CASCADE,
      seat_number TEXT NOT NULL,
      booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
      UNIQUE(schedule_id, seat_number)
    );

    -- Payments
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
      payment_method TEXT NOT NULL, -- 'upi', 'credit_card', 'debit_card', 'counter'
      transaction_id TEXT UNIQUE NOT NULL,
      amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'success',
      simulated_meta TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Coupons
    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE NOT NULL,
      discount_percent INTEGER NOT NULL,
      max_discount INTEGER NOT NULL,
      min_booking_amount INTEGER NOT NULL,
      valid_until TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      description TEXT
    );

    -- Reviews
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      bus_id INTEGER NOT NULL REFERENCES buses(id) ON DELETE CASCADE,
      user_name TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
      comment TEXT NOT NULL,
      route_name TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Notifications
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'booking',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    -- Performance Indexes
    CREATE INDEX IF NOT EXISTS idx_schedules_route ON bus_schedules(route_id, journey_date);
    CREATE INDEX IF NOT EXISTS idx_booked_seats_schedule ON booked_seats(schedule_id);
    CREATE INDEX IF NOT EXISTS idx_seats_bus ON seats(bus_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_code ON bookings(booking_id);
    CREATE INDEX IF NOT EXISTS idx_reviews_bus ON reviews(bus_id);
  `);
}

