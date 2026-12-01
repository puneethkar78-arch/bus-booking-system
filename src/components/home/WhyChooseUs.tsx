import React from 'react';
import { ShieldCheck, Clock, RefreshCw, Headphones, Wifi, Navigation } from 'lucide-react';

const features = [
  {
    icon: ShieldCheck,
    color: 'text-skybrand-500 bg-skybrand-500/10',
    title: 'Sanitized & Certified Buses',
    desc: 'Every coach undergoes multi-point safety inspections, deep sanitization, and clean linen replenishment before departure.',
  },
  {
    icon: Navigation,
    color: 'text-orangebrand-500 bg-orangebrand-500/10',
    title: 'Live GPS Bus Tracking',
    desc: 'Share live bus location with your family. Receive real-time boarding alerts and arrival estimates on your mobile.',
  },
  {
    icon: RefreshCw,
    color: 'text-emerald-500 bg-emerald-500/10',
    title: 'Instant Refund Simulation',
    desc: 'Changed your plans? Cancel your booking seamlessly with 1-click transparent refund processing into your original method.',
  },
  {
    icon: Clock,
    color: 'text-purplebrand-500 bg-purplebrand-500/10',
    title: '98.4% On-Time Record',
    desc: 'Punctual departure schedules with dedicated highway priority lanes and professional double-driver long-distance shifts.',
  },
  {
    icon: Wifi,
    color: 'text-cyanbrand-500 bg-cyanbrand-500/10',
    title: 'Premium Cabin Comfort',
    desc: 'High speed Wi-Fi, personal 220V charging ports, reading lights, individual AC vents, and ergonomic memory foam sleeper berths.',
  },
  {
    icon: Headphones,
    color: 'text-pink-500 bg-pink-500/10',
    title: '24x7 Customer Support',
    desc: 'Our dedicated travel support specialists are always on standby via toll-free helpline, WhatsApp, and live chat.',
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-20 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-extrabold uppercase tracking-widest text-skybrand-600 dark:text-skybrand-400">
            Unmatched Travel Standard
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-navy-900 dark:text-white tracking-tight mt-1">
            Why Millions Trust Travellio
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            We are redefining intercity highway mobility with tech-first luxury buses, transparent pricing, and relentless passenger care.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`w-14 h-14 rounded-2xl ${item.color} flex items-center justify-center mb-6`}>
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-navy-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

