import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const routes = db.prepare(`
      SELECT 
        r.id,
        r.source_city,
        r.destination_city,
        r.distance_km,
        r.duration_hours,
        r.is_popular,
        (
          SELECT COUNT(*)
          FROM boarding_points bp
          WHERE bp.route_id = r.id
        ) as boarding_points_count,
        (
          SELECT COUNT(*)
          FROM dropping_points dp
          WHERE dp.route_id = r.id
        ) as dropping_points_count,
        (
          SELECT COUNT(*)
          FROM bus_schedules s
          WHERE s.route_id = r.id
        ) as active_schedules_count
      FROM routes r
      ORDER BY r.source_city ASC, r.destination_city ASC
    `).all();

    return NextResponse.json({ success: true, routes });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { sourceCity, destinationCity, distanceKm, durationHours, isPopular } = await req.json();

    if (!sourceCity || !destinationCity || !distanceKm || !durationHours) {
      return NextResponse.json({ error: 'Source, destination, distance, and duration are required' }, { status: 400 });
    }

    const db = getDb();
    const insertRoute = db.prepare(`
      INSERT INTO routes (source_city, destination_city, distance_km, duration_hours, is_popular, popular_image)
      VALUES (?, ?, ?, ?, ?, 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80')
    `);

    const result = insertRoute.run(
      sourceCity.trim(),
      destinationCity.trim(),
      Number(distanceKm),
      Number(durationHours),
      isPopular ? 1 : 0
    );

    const routeId = Number(result.lastInsertRowid);

    // Create default boarding & dropping points for the route
    db.prepare(`
      INSERT INTO boarding_points (route_id, location_name, landmark, time_offset_minutes)
      VALUES (?, ?, 'Central Point', 0)
    `).run(routeId, `${sourceCity.trim()} Main Bus Stand`);

    db.prepare(`
      INSERT INTO dropping_points (route_id, location_name, landmark, time_offset_minutes)
      VALUES (?, ?, 'City Center', ?)
    `).run(routeId, `${destinationCity.trim()} Highway Junction`, Math.round(Number(durationHours) * 60));

    return NextResponse.json({
      success: true,
      message: 'New route and transit points added successfully!',
      routeId,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

