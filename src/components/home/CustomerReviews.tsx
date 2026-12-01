import React from 'react';
import { Star, CheckCircle, Quote } from 'lucide-react';

const reviews = [
  {
    name: 'Rahul Sharma',
    city: 'Ahmedabad',
    route: 'Ahmedabad to Mumbai',
    rating: 5,
    operator: 'Zingbus Diamond Club',
    comment:
      'The cleanest sleeper bus cabin I have ever traveled in! The Wi-Fi was fast, blankets were sealed and sanitized, and we reached Mumbai Borivali 15 minutes before time.',
    date: 'Travelled 2 days ago',
  },
  {
    name: 'Priya Patel',
    city: 'Surat',
    route: 'Surat to Pune',
    rating: 5,
    operator: 'VRL Multi-Axle Travels',
    comment:
      'As a solo female traveler, safety is my number 1 concern. Travellio ladies quota berth and live GPS tracking gave my parents complete peace of mind. Excellent experience!',
    date: 'Travelled last week',
  },
  {
    name: 'Amitabh Sen',
    city: 'New Delhi',
    route: 'Delhi to Jaipur',
    rating: 5,
    operator: 'IntrCity SmartBus',
    comment:
      'Loved the onboard smart lounge and clean washroom! Seat selection was super intuitive and getting digital ticket on WhatsApp was instant.',
    date: 'Travelled 3 days ago',
  },
];

export default function CustomerReviews() {
  return (
    <section className="py-20 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-extrabold uppercase tracking-widest text-orangebrand-600 dark:text-orangebrand-400">
            Real Traveler Experiences
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-navy-900 dark:text-white tracking-tight mt-1">
            Loved by Over 500,000+ Passengers
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Read authentic reviews from verified passengers who booked through Travellio.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {reviews.map((r, i) => (
            <div
              key={i}
              className="relative bg-slate-50 dark:bg-slate-800/50 rounded-3xl p-7 border border-slate-100 dark:border-slate-700/60 shadow-sm flex flex-col justify-between"
            >
              <Quote className="absolute top-6 right-6 w-8 h-8 text-slate-200 dark:text-slate-700 pointer-events-none" />

              <div>
                {/* Star Ratings */}
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(r.rating)].map((_, s) => (
                    <Star key={s} className="w-4 h-4 text-amber-400 fill-amber-400" />
                  ))}
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed mb-6 font-normal">
                  "{r.comment}"
                </p>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-navy-900 dark:text-white">{r.name}</span>
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  </div>
                  <span className="text-[11px] text-slate-400 block">{r.route}</span>
                </div>
                <span className="text-[10px] text-slate-400">{r.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

