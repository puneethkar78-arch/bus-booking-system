import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = getDb();

    // Get distinct cities
    const citiesRows = db.prepare(`
      SELECT DISTINCT source_city as city FROM routes
      UNION
      SELECT DISTINCT destination_city as city FROM routes
      ORDER BY city ASC
    `).all() as { city: string }[];

    const cities = citiesRows.map((r) => r.city);

    // Get popular routes
    const popularRoutes = db.prepare(`
      SELECT r.id, r.source_city, r.destination_city, r.distance_km, r.duration_hours, r.popular_image,
             MIN(s.base_price) as min_price
      FROM routes r
      LEFT JOIN bus_schedules s ON r.id = s.route_id
      WHERE r.is_popular = 1
      GROUP BY r.id
      LIMIT 8
    `).all();

    return NextResponse.json({
      cities,
      popularRoutes,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
