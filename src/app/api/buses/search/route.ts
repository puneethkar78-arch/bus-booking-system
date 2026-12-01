import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const from = searchParams.get('from')?.trim();
    const to = searchParams.get('to')?.trim();
    const date = searchParams.get('date')?.trim();

    // Filters
    const acOnly = searchParams.get('ac') === 'true';
    const nonAcOnly = searchParams.get('nonAc') === 'true';
    const sleeperOnly = searchParams.get('sleeper') === 'true';
    const seaterOnly = searchParams.get('seater') === 'true';
    const minRating = Number(searchParams.get('minRating')) || 0;
    const maxPrice = Number(searchParams.get('maxPrice')) || 999999;
    const operator = searchParams.get('operator')?.trim();
    const departureSlot = searchParams.get('departureSlot'); // morning, afternoon, evening, night
    const sortBy = searchParams.get('sortBy') || 'price_asc'; // price_asc, price_desc, rating_desc, earliest, duration

    const db = getDb();

    // Base query
    let query = `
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
        bt.total_seats,
        bt.has_upper_deck,
        op.id as operator_id,
        op.name as operator_name,
        op.logo as operator_logo,
        op.rating as operator_rating,
        op.review_count as operator_reviews,
        r.id as route_id,
        r.source_city,
        r.destination_city,
        r.distance_km,
        r.duration_hours,
        (
          SELECT COUNT(*)
          FROM booked_seats bs
          WHERE bs.schedule_id = s.id
        ) as booked_seats_count
      FROM bus_schedules s
      JOIN buses b ON s.bus_id = b.id
      JOIN bus_types bt ON b.bus_type_id = bt.id
      JOIN bus_operators op ON b.operator_id = op.id
      JOIN routes r ON s.route_id = r.id
      WHERE s.status = 'scheduled'
    `;

    const params: any[] = [];

    if (from) {
      query += ` AND LOWER(r.source_city) LIKE LOWER(?)`;
      params.push(`%${from}%`);
    }

    if (to) {
      query += ` AND LOWER(r.destination_city) LIKE LOWER(?)`;
      params.push(`%${to}%`);
    }

    if (date) {
      query += ` AND s.journey_date = ?`;
      params.push(date);
    }

    if (acOnly) {
      query += ` AND bt.is_ac = 1`;
    } else if (nonAcOnly) {
      query += ` AND bt.is_ac = 0`;
    }

    if (sleeperOnly) {
      query += ` AND bt.category = 'sleeper'`;
    } else if (seaterOnly) {
      query += ` AND bt.category = 'seater'`;
    }

    if (minRating > 0) {
      query += ` AND b.rating >= ?`;
      params.push(minRating);
    }

    if (maxPrice < 999999) {
      query += ` AND s.base_price <= ?`;
      params.push(maxPrice);
    }

    if (operator) {
      query += ` AND LOWER(op.name) LIKE LOWER(?)`;
      params.push(`%${operator}%`);
    }

    // Departure slot filtering
    if (departureSlot === 'morning') {
      // 06:00 to 12:00
      query += ` AND s.departure_time >= '06:00' AND s.departure_time < '12:00'`;
    } else if (departureSlot === 'afternoon') {
      // 12:00 to 18:00
      query += ` AND s.departure_time >= '12:00' AND s.departure_time < '18:00'`;
    } else if (departureSlot === 'evening') {
      // 18:00 to 23:00
      query += ` AND s.departure_time >= '18:00' AND s.departure_time < '23:00'`;
    } else if (departureSlot === 'night') {
      // 23:00 to 06:00
      query += ` AND (s.departure_time >= '23:00' OR s.departure_time < '06:00')`;
    }

    // Sorting
    switch (sortBy) {
      case 'price_asc':
        query += ` ORDER BY s.base_price ASC`;
        break;
      case 'price_desc':
        query += ` ORDER BY s.base_price DESC`;
        break;
      case 'rating_desc':
        query += ` ORDER BY b.rating DESC`;
        break;
      case 'earliest':
        query += ` ORDER BY s.departure_time ASC`;
        break;
      case 'duration':
        query += ` ORDER BY r.duration_hours ASC`;
        break;
      default:
        query += ` ORDER BY s.departure_time ASC`;
    }

    const rows = db.prepare(query).all(...params) as any[];

    // Format rows with calculated available seats and amenities array
    const buses = rows.map((b) => {
      let amenitiesList: string[] = [];
      try {
        amenitiesList = JSON.parse(b.amenities);
      } catch {
        amenitiesList = ['Charging Point', 'Water Bottle'];
      }

      const availableSeats = Math.max(0, b.total_seats - b.booked_seats_count);

      return {
        scheduleId: b.schedule_id,
        journeyDate: b.journey_date,
        departureTime: b.departure_time,
        arrivalTime: b.arrival_time,
        basePrice: b.base_price,
        sleeperPrice: b.sleeper_price,
        availableSeats,
        totalSeats: b.total_seats,
        bus: {
          id: b.bus_id,
          name: b.bus_name,
          busNumber: b.bus_number,
          rating: b.bus_rating,
          amenities: amenitiesList,
          type: {
            name: b.bus_type_name,
            category: b.bus_type_category,
            isAc: Boolean(b.is_ac),
            hasUpperDeck: Boolean(b.has_upper_deck),
          },
          operator: {
            id: b.operator_id,
            name: b.operator_name,
            logo: b.operator_logo,
            rating: b.operator_rating,
            reviewCount: b.operator_reviews,
          },
        },
        route: {
          id: b.route_id,
          sourceCity: b.source_city,
          destinationCity: b.destination_city,
          distanceKm: b.distance_km,
          durationHours: b.duration_hours,
        },
      };
    });

    // Also get all distinct operators for filter sidebar
    const operators = db.prepare('SELECT DISTINCT name FROM bus_operators ORDER BY name ASC').all() as { name: string }[];

    return NextResponse.json({
      success: true,
      count: buses.length,
      buses,
      filters: {
        operators: operators.map((o) => o.name),
        minPrice: buses.length ? Math.min(...buses.map((b) => b.basePrice)) : 300,
        maxPrice: buses.length ? Math.max(...buses.map((b) => b.sleeperPrice || b.basePrice)) : 2500,
      },
    });
  } catch (error: any) {
    console.error('Bus search error:', error);
    return NextResponse.json({ error: 'Search failed: ' + error.message }, { status: 500 });
  }
}
