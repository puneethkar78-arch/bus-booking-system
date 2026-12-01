'use client';

import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

const faqs = [
  {
    q: 'How do I download or print my bus ticket after booking?',
    a: 'Immediately after successful payment confirmation, you will see your digital ticket with a verifiable QR code. You can click "Download PDF" or "Print Ticket" directly from that page or at any time in "My Bookings" in your dashboard.',
  },
  {
    q: 'Can I cancel my bus ticket and get an instant refund?',
    a: 'Yes! You can cancel your booking directly from your user dashboard. Cancellations made more than 6 hours prior to departure receive an 85% to 90% instant simulated refund back to your payment account.',
  },
  {
    q: 'How does live seat selection work?',
    a: 'Our bus seat selector displays real-time layout directly from the database. Available seats appear in Green, already booked seats in Red, your chosen seats in Blue, and ladies quota berths with a special indicator. Double booking is prevented by atomic database locks.',
  },
  {
    q: 'Are children required to have a separate bus ticket?',
    a: 'Children aged 5 years and above require an individual seat reservation. Children below 5 can travel on an accompanying parent berth without an extra ticket.',
  },
  {
    q: 'What amenities are provided on AC Sleeper buses?',
    a: 'Most of our premium Volvo and BharatBenz sleepers provide high-speed Wi-Fi, 220V charging ports, sanitized blankets and pillows, sealed mineral water bottles, and emergency SOS call buttons.',
  },
];

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faq-section" className="py-20 bg-slate-50 dark:bg-slate-950 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">
            <HelpCircle className="w-3.5 h-3.5" />
            Got Questions?
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-navy-900 dark:text-white tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Everything you need to know about booking, seat layouts, cancellations, and boarding.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm transition"
              >
                <button
                  onClick={() => toggle(idx)}
                  className="w-full py-4 px-6 text-left flex items-center justify-between gap-4 font-bold text-slate-800 dark:text-slate-100 hover:text-skybrand-600 transition"
                >
                  <span className="text-sm sm:text-base">{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-skybrand-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800/60">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

