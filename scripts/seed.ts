import { seedDatabase } from '../src/lib/seed';
import { getDb } from '../src/lib/db';

console.log('Running database seeding script...');
seedDatabase();

const db = getDb();
const users = db.prepare('SELECT id, name, email, role FROM users').all();
const buses = db.prepare('SELECT id, name, bus_number FROM buses').all();
const routes = db.prepare('SELECT id, source_city, destination_city FROM routes').all();
const schedules = db.prepare('SELECT COUNT(*) as count FROM bus_schedules').get() as { count: number };
const seats = db.prepare('SELECT COUNT(*) as count FROM seats').get() as { count: number };
const coupons = db.prepare('SELECT code, discount_percent FROM coupons').all();

console.log('--- DATABASE STATUS ---');
console.log('Users count:', users.length, users);
console.log('Buses count:', buses.length);
console.log('Routes count:', routes.length);
console.log('Schedules count:', schedules.count);
console.log('Seats count:', seats.count);
console.log('Coupons:', coupons);
console.log('--- SEEDING COMPLETE ---');

