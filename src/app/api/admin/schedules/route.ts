import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const schedules = db.prepare(`
      SELECT 
        s.id,
        s.journey_date,
        s.departure_time,
        s.arrival_time,
        s.base_price,
        s.sleeper_price,
        s.status,
        b.name as bus_name,
        b.bus_number,
        op.name as operator_name,
        r.source_city,
        r.destination_city,
        (
          SELECT COUNT(*)
          FROM booked_seats bs
          WHERE bs.schedule_id = s.id
        ) as booked_seats_count,
        bt.total_seats
      FROM bus_schedules s
      JOIN buses b ON s.bus_id = b.id
      JOIN bus_types bt ON b.bus_type_id = bt.id
      JOIN bus_operators op ON b.operator_id = op.id
      JOIN routes r ON s.route_id = r.id
      ORDER BY s.journey_date DESC, s.departure_time ASC
      LIMIT 100
    `).all();

    const buses = db.prepare('SELECT id, name, bus_number FROM buses ORDER BY name ASC').all();
    const routes = db.prepare('SELECT id, source_city, destination_city FROM routes ORDER BY source_city ASC').all();

    return NextResponse.json({
      success: true,
      schedules,
      buses,
      routes,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { busId, routeId, journeyDate, departureTime, arrivalTime, basePrice, sleeperPrice } = await req.json();

    if (!busId || !routeId || !journeyDate || !departureTime || !arrivalTime || !basePrice) {
      return NextResponse.json({ error: 'All schedule details are required' }, { status: 400 });
    }

    const db = getDb();
    const insertStmt = db.prepare(`
      INSERT INTO bus_schedules (bus_id, route_id, journey_date, departure_time, arrival_time, base_price, sleeper_price, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'scheduled')
    `);

    const result = insertStmt.run(
      Number(busId),
      Number(routeId),
      journeyDate.trim(),
      departureTime.trim(),
      arrivalTime.trim(),
      Number(basePrice),
      sleeperPrice ? Number(sleeperPrice) : null
    );

    return NextResponse.json({
      success: true,
      message: 'New bus departure schedule created!',
      scheduleId: Number(result.lastInsertRowid),
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

