import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();

    const buses = db.prepare(`
      SELECT 
        b.id,
        b.name,
        b.bus_number,
        b.amenities,
        b.rating,
        b.created_at,
        op.id as operator_id,
        op.name as operator_name,
        bt.id as bus_type_id,
        bt.name as bus_type_name,
        bt.category as bus_type_category,
        bt.total_seats,
        bt.has_upper_deck,
        (
          SELECT COUNT(*)
          FROM bus_schedules s
          WHERE s.bus_id = b.id
        ) as total_schedules
      FROM buses b
      JOIN bus_operators op ON b.operator_id = op.id
      JOIN bus_types bt ON b.bus_type_id = bt.id
      ORDER BY b.id DESC
    `).all() as any[];

    const formattedBuses = buses.map((b) => {
      let amenitiesList = [];
      try {
        amenitiesList = JSON.parse(b.amenities);
      } catch {
        amenitiesList = [];
      }
      return { ...b, amenities: amenitiesList };
    });

    const operators = db.prepare('SELECT id, name FROM bus_operators ORDER BY name ASC').all();
    const busTypes = db.prepare('SELECT id, name, category, total_seats, has_upper_deck FROM bus_types').all();

    return NextResponse.json({
      success: true,
      buses: formattedBuses,
      operators,
      busTypes,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, busNumber, operatorId, busTypeId, amenities } = body;

    if (!name || !busNumber || !operatorId || !busTypeId) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const db = getDb();

    // Check unique bus number
    const existing = db.prepare('SELECT id FROM buses WHERE bus_number = ?').get(busNumber.trim());
    if (existing) {
      return NextResponse.json({ error: 'Bus with this registration number already exists.' }, { status: 409 });
    }

    const amenitiesJson = JSON.stringify(amenities || ['Charging Port', 'Water Bottle']);
    const insertStmt = db.prepare(`
      INSERT INTO buses (operator_id, bus_type_id, bus_number, name, amenities, rating)
      VALUES (?, ?, ?, ?, ?, 4.7)
    `);

    const result = insertStmt.run(operatorId, busTypeId, busNumber.trim().toUpperCase(), name.trim(), amenitiesJson);
    const newBusId = Number(result.lastInsertRowid);

    // Automatically generate seats according to bus type!
    const busType = db.prepare('SELECT category, has_upper_deck FROM bus_types WHERE id = ?').get(busTypeId) as any;
    const insertSeat = db.prepare(`
      INSERT INTO seats (bus_id, seat_number, deck, seat_type, row_idx, col_idx, is_window, is_ladies, price_multiplier)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    if (busType.has_upper_deck || busType.category === 'sleeper') {
      // 5 rows lower, 5 rows upper (30 berths)
      for (let r = 1; r <= 5; r++) {
        insertSeat.run(newBusId, `L${(r - 1) * 3 + 1}`, 'lower', 'sleeper', r, 1, 1, 0, 1.05);
        insertSeat.run(newBusId, `L${(r - 1) * 3 + 2}`, 'lower', 'sleeper', r, 2, 0, r === 1 ? 1 : 0, 1.0);
        insertSeat.run(newBusId, `L${(r - 1) * 3 + 3}`, 'lower', 'sleeper', r, 3, 1, r === 1 ? 1 : 0, 1.05);

        insertSeat.run(newBusId, `U${(r - 1) * 3 + 1}`, 'upper', 'sleeper', r, 1, 1, 0, 1.1);
        insertSeat.run(newBusId, `U${(r - 1) * 3 + 2}`, 'upper', 'sleeper', r, 2, 0, 0, 1.0);
        insertSeat.run(newBusId, `U${(r - 1) * 3 + 3}`, 'upper', 'sleeper', r, 3, 1, 0, 1.1);
      }
    } else {
      // 9 rows 2+2 seater (36 seats)
      for (let r = 1; r <= 9; r++) {
        insertSeat.run(newBusId, `${r}A`, 'lower', 'seater', r, 1, 1, 0, 1.05);
        insertSeat.run(newBusId, `${r}B`, 'lower', 'seater', r, 2, 0, r === 1 ? 1 : 0, 1.0);
        insertSeat.run(newBusId, `${r}C`, 'lower', 'seater', r, 3, 0, r === 1 ? 1 : 0, 1.0);
        insertSeat.run(newBusId, `${r}D`, 'lower', 'seater', r, 4, 1, 0, 1.05);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'New bus added and seating configuration created successfully!',
      busId: newBusId,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const busId = Number(searchParams.get('id'));
    if (!busId) {
      return NextResponse.json({ error: 'Bus ID required' }, { status: 400 });
    }

    const db = getDb();
    db.prepare('DELETE FROM buses WHERE id = ?').run(busId);

    return NextResponse.json({ success: true, message: 'Bus removed from fleet.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

