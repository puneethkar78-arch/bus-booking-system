'use client';

import React, { useState } from 'react';
import { Tag, Copy, Check, Sparkles } from 'lucide-react';

const offers = [
  {
    code: 'FIRSTBUS',
    title: 'Flat 20% Off',
    desc: 'Valid on first bus booking across all intercity routes. Max discount ₹250.',
    minSpend: '₹400 min booking',
    tag: 'New User Special',
    color: 'from-orangebrand-500 to-amber-500',
  },
  {
    code: 'TRAVELINDIA',
    title: '15% Express Discount',
    desc: 'Unlimited rides across Ahmedabad, Mumbai, Delhi, Jaipur & Bangalore.',
    minSpend: '₹500 min booking',
    tag: 'Popular',
    color: 'from-indigo-600 to-skybrand-600',
  },
  {
    code: 'FESTIVE100',
    title: 'Flat ₹100 Cashback',
    desc: 'Instant cashback directly applied to your fare on bookings above ₹700.',
    minSpend: '₹700 min booking',
    tag: 'Festive Season',
    color: 'from-purplebrand-600 to-pink-600',
  },
];

export default function OffersSection() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  return (
    <section id="special-offers" className="py-20 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orangebrand-100 dark:bg-orangebrand-950/60 text-orangebrand-700 dark:text-orangebrand-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Tag className="w-3.5 h-3.5" />
            Exclusive Deals & Coupons
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-navy-900 dark:text-white tracking-tight">
            Save Big on Every Journey
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Apply these verified coupon codes during checkout to unlock instant discounts and cashback.
          </p>
        </div>

        {/* Coupons Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {offers.map((offer) => (
            <div
              key={offer.code}
              className="relative rounded-3xl p-6 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col justify-between overflow-hidden shadow-sm hover:shadow-xl transition-all"
            >
              {/* Top Accent Strip */}
              <div className={`absolute top-0 left-0 right-0 h-2 bg-gradient-to-r ${offer.color}`} />

              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-[10px] tracking-wider uppercase border border-slate-200 dark:border-slate-600">
                    {offer.tag}
                  </span>
                  <Sparkles className="w-4 h-4 text-orangebrand-500" />
                </div>

                <h3 className="text-2xl font-black text-navy-900 dark:text-white mb-1">
                  {offer.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                  {offer.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-dashed border-slate-200 dark:border-slate-700">
                <span className="text-[11px] text-slate-400 block mb-2">{offer.minSpend}</span>
                <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-700">
                  <span className="font-mono font-black text-sm tracking-widest text-navy-900 dark:text-white pl-2">
                    {offer.code}
                  </span>
                  <button
                    onClick={() => handleCopy(offer.code)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-skybrand-600 hover:text-white text-slate-700 dark:text-slate-200 font-bold text-xs transition"
                  >
                    {copiedCode === offer.code ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-emerald-600">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

