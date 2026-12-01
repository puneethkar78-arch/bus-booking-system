import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const scheduleId = Number(params.id);
    if (!scheduleId) {
      return NextResponse.json({ error: 'Invalid schedule ID' }, { status: 400 });
    }

    const db = getDb();

    // 1. Fetch schedule, bus, operator, and route
    const schedule = db.prepare(`
      SELECT 
        s.id as schedule_id,
        s.journey_date,
        s.departure_time,
        s.arrival_time,
        s.base_price,
        s.sleeper_price,
        s.status as schedule_status,
        b.id as bus_id,
        b.name as bus_name,
        b.bus_number,
        b.amenities,
        b.rating as bus_rating,
        bt.name as bus_type_name,
        bt.category as bus_type_category,
        bt.is_ac,
        bt.has_upper_deck,
        op.id as operator_id,
        op.name as operator_name,
        op.logo as operator_logo,
        op.rating as operator_rating,
        r.id as route_id,
        r.source_city,
        r.destination_city,
        r.distance_km,
        r.duration_hours
      FROM bus_schedules s
      JOIN buses b ON s.bus_id = b.id
      JOIN bus_types bt ON b.bus_type_id = bt.id
      JOIN bus_operators op ON b.operator_id = op.id
      JOIN routes r ON s.route_id = r.id
      WHERE s.id = ?
    `).get(scheduleId) as any;

    if (!schedule) {
      return NextResponse.json({ error: 'Schedule not found' }, { status: 404 });
    }

    // Parse amenities
    let amenities: string[] = [];
    try {
      amenities = JSON.parse(schedule.amenities);
    } catch {
      amenities = ['Charging Port', 'Water Bottle'];
    }

    // 2. Fetch Boarding Points for route
    const boardingPoints = db.prepare(`
      SELECT id, location_name, landmark, time_offset_minutes
      FROM boarding_points
      WHERE route_id = ?
      ORDER BY time_offset_minutes ASC
    `).all(schedule.route_id);

    // 3. Fetch Dropping Points for route
    const droppingPoints = db.prepare(`
      SELECT id, location_name, landmark, time_offset_minutes
      FROM dropping_points
      WHERE route_id = ?
      ORDER BY time_offset_minutes ASC
    `).all(schedule.route_id);

    // 4. Fetch Seats for bus
    const seats = db.prepare(`
      SELECT 
        id,
        seat_number,
        deck,
        seat_type,
        row_idx,
        col_idx,
        is_window,
        is_ladies,
        price_multiplier
      FROM seats
      WHERE bus_id = ?
      ORDER BY deck ASC, row_idx ASC, col_idx ASC
    `).all(schedule.bus_id) as any[];

    // 5. Fetch Booked Seats for this schedule
    const bookedSeatRows = db.prepare(`
      SELECT seat_number
      FROM booked_seats
      WHERE schedule_id = ?
    `).all(scheduleId) as { seat_number: string }[];

    const bookedSeatSet = new Set(bookedSeatRows.map((b) => b.seat_number));

    // Calculate dynamic price per seat
    const seatsWithStatus = seats.map((s) => {
      const isBooked = bookedSeatSet.has(s.seat_number);
      const baseFare = s.seat_type === 'sleeper' && schedule.sleeper_price ? schedule.sleeper_price : schedule.base_price;
      const fare = Math.round(baseFare * (s.price_multiplier || 1.0));

      return {
        id: s.id,
        seatNumber: s.seat_number,
        deck: s.deck,
        seatType: s.seat_type,
        row: s.row_idx,
        col: s.col_idx,
        isWindow: Boolean(s.is_window),
        isLadies: Boolean(s.is_ladies),
        fare,
        isBooked,
      };
    });

    return NextResponse.json({
      success: true,
      schedule: {
        id: schedule.schedule_id,
        journeyDate: schedule.journey_date,
        departureTime: schedule.departure_time,
        arrivalTime: schedule.arrival_time,
        basePrice: schedule.base_price,
        sleeperPrice: schedule.sleeper_price,
        bus: {
          id: schedule.bus_id,
          name: schedule.bus_name,
          busNumber: schedule.bus_number,
          amenities,
          rating: schedule.bus_rating,
          type: {
            name: schedule.bus_type_name,
            category: schedule.bus_type_category,
            isAc: Boolean(schedule.is_ac),
            hasUpperDeck: Boolean(schedule.has_upper_deck),
          },
          operator: {
            name: schedule.operator_name,
            logo: schedule.operator_logo,
            rating: schedule.operator_rating,
          },
        },
        route: {
          id: schedule.route_id,
          sourceCity: schedule.source_city,
          destinationCity: schedule.destination_city,
          distanceKm: schedule.distance_km,
          durationHours: schedule.duration_hours,
        },
      },
      boardingPoints,
      droppingPoints,
      seats: seatsWithStatus,
    });
  } catch (error: any) {
    console.error('Fetch schedule seats error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

