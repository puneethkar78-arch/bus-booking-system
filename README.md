# Bus Booking System

A Next.js application for searching bus routes and schedules, reserving seats, and managing tickets.

## Features

- Account registration, login, profile, and password recovery
- Route and schedule search with seat selection
- Checkout, coupon validation, and booking confirmation
- Booking history, cancellation, and ticket pages
- Admin pages for buses, routes, schedules, users, bookings, and metrics

## Stack

Next.js 14, React 18, TypeScript, Tailwind CSS, and SQLite.

## Run locally

Requires Node.js.

```bash
npm install
npm run dev
```

Open the local URL printed by Next.js. The working folder's SQLite database was left out of this public repository because it is local application data. Use the database setup and seed code in `src/lib/db.ts` and `scripts/seed.ts` when setting up a local copy.
