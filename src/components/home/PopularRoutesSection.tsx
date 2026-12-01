'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, ArrowRight, Shield, Zap } from 'lucide-react';

interface RouteItem {
  id: number;
  source_city: string;
  destination_city: string;
  distance_km: number;
  duration_hours: number;
  popular_image: string;
  min_price?: number;
}

const routesData: RouteItem[] = [
  {
    id: 1,
    source_city: 'Ahmedabad',
    destination_city: 'Mumbai',
    distance_km: 530,
    duration_hours: 8.5,
    popular_image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=600&auto=format&fit=crop&q=80',
    min_price: 650,
  },
  {
    id: 3,
    source_city: 'Rajkot',
    destination_city: 'Ahmedabad',
    distance_km: 220,
    duration_hours: 4.0,
    popular_image: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=600&auto=format&fit=crop&q=80',
    min_price: 350,
  },
  {
    id: 5,
    source_city: 'Surat',
    destination_city: 'Pune',
    distance_km: 415,
    duration_hours: 7.5,
    popular_image: 'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=600&auto=format&fit=crop&q=80',
    min_price: 850,
  },
  {
    id: 7,
    source_city: 'Delhi',
    destination_city: 'Jaipur',
    distance_km: 280,
    duration_hours: 5.0,
    popular_image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=600&auto=format&fit=crop&q=80',
    min_price: 550,
  },
  {
    id: 9,
    source_city: 'Hyderabad',
    destination_city: 'Bangalore',
    distance_km: 570,
    duration_hours: 9.0,
    popular_image: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=600&auto=format&fit=crop&q=80',
    min_price: 950,
  },
  {
    id: 12,
    source_city: 'Mumbai',
    destination_city: 'Goa',
    distance_km: 590,
    duration_hours: 11.0,
    popular_image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&auto=format&fit=crop&q=80',
    min_price: 1200,
  },
];

export default function PopularRoutesSection() {
  return (
    <section id="popular-routes" className="py-20 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-skybrand-100 dark:bg-skybrand-950/60 text-skybrand-700 dark:text-skybrand-400 text-xs font-bold uppercase tracking-wider mb-2">
              <Zap className="w-3.5 h-3.5" />
              High Frequency Departures
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-navy-900 dark:text-white tracking-tight">
              Popular Intercity Routes
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Top booked connections with highest frequency and premium Volvo sleeper coaches
            </p>
          </div>

          <div className="mt-4 md:mt-0 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Over 25,000+ happy passengers this week
          </div>
        </div>

        {/* Route Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {routesData.map((route) => (
            <div
              key={route.id}
              className="group relative bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl border border-slate-100 dark:border-slate-800 transition-all duration-300 hover:-translate-y-1.5 flex flex-col"
            >
              {/* Route Thumbnail Image */}
              <div className="relative h-48 w-full overflow-hidden">
                <img
                  src={route.popular_image}
                  alt={`${route.source_city} to ${route.destination_city}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                {/* Price Tag Badge */}
                <div className="absolute top-4 right-4 px-3 py-1.5 rounded-xl bg-orangebrand-500 text-white font-extrabold text-xs shadow-lg flex items-center gap-1">
                  <span>From ₹{route.min_price}</span>
                </div>

                {/* Cities Title on Image */}
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <div className="flex items-center gap-2 text-lg font-black">
                    <span>{route.source_city}</span>
                    <span className="text-orangebrand-400">→</span>
                    <span>{route.destination_city}</span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-300 mt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-skybrand-400" />
                      {route.duration_hours} hrs
                    </span>
                    <span>•</span>
                    <span>{route.distance_km} km</span>
                  </div>
                </div>
              </div>

              {/* Bottom Card Content */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <span className="flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-emerald-500" />
                    AC Sleeper & Seater available
                  </span>
                  <span className="text-skybrand-600 dark:text-skybrand-400 font-semibold">12+ Daily Buses</span>
                </div>

                <div className="pt-4 flex items-center justify-between">
                  <div>
                    <span className="block text-[11px] text-slate-400">Starting at</span>
                    <span className="text-xl font-black text-navy-900 dark:text-white">₹{route.min_price}</span>
                  </div>

                  <Link
                    href={`/search?from=${encodeURIComponent(route.source_city)}&to=${encodeURIComponent(route.destination_city)}`}
                    className="px-4 py-2.5 bg-skybrand-600 hover:bg-skybrand-700 text-white font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-md shadow-skybrand-500/20"
                  >
                    <span>View Buses</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

