'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  MapPin,
  Calendar,
  Users,
  ArrowRightLeft,
  Search,
  Sparkles,
  ShieldCheck,
  Zap,
  Star,
} from 'lucide-react';

export default function HeroSearch() {
  const router = useRouter();

  const [fromCity, setFromCity] = useState('Ahmedabad');
  const [toCity, setToCity] = useState('Mumbai');
  const [journeyDate, setJourneyDate] = useState('');
  const [passengers, setPassengers] = useState(1);
  const [cities, setCities] = useState<string[]>([]);
  const [fromSuggestions, setFromSuggestions] = useState<string[]>([]);
  const [toSuggestions, setToSuggestions] = useState<string[]>([]);
  const [showFromDropdown, setShowFromDropdown] = useState(false);
  const [showToDropdown, setShowToDropdown] = useState(false);

  useEffect(() => {
    // Default journey date to today (or tomorrow if late evening)
    const today = new Date().toISOString().split('T')[0];
    setJourneyDate(today);

    // Fetch cities
    fetch('/api/cities')
      .then((res) => res.json())
      .then((data) => {
        if (data.cities) {
          setCities(data.cities);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  const handleSwap = () => {
    const temp = fromCity;
    setFromCity(toCity);
    setToCity(temp);
  };

  const handleFromChange = (val: string) => {
    setFromCity(val);
    if (val.trim().length > 0) {
      setFromSuggestions(
        cities.filter((c) => c.toLowerCase().includes(val.toLowerCase()) && c.toLowerCase() !== toCity.toLowerCase())
      );
      setShowFromDropdown(true);
    } else {
      setShowFromDropdown(false);
    }
  };

  const handleToChange = (val: string) => {
    setToCity(val);
    if (val.trim().length > 0) {
      setToSuggestions(
        cities.filter((c) => c.toLowerCase().includes(val.toLowerCase()) && c.toLowerCase() !== fromCity.toLowerCase())
      );
      setShowToDropdown(true);
    } else {
      setShowToDropdown(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fromCity || !toCity) return;
    router.push(`/search?from=${encodeURIComponent(fromCity)}&to=${encodeURIComponent(toCity)}&date=${journeyDate}&passengers=${passengers}`);
  };

  const quickRoutes = [
    { from: 'Ahmedabad', to: 'Mumbai' },
    { from: 'Rajkot', to: 'Ahmedabad' },
    { from: 'Surat', to: 'Pune' },
    { from: 'Delhi', to: 'Jaipur' },
    { from: 'Hyderabad', to: 'Bangalore' },
  ];

  return (
    <section id="search-section" className="relative pt-12 pb-24 overflow-hidden bg-gradient-to-b from-navy-950 via-navy-900 to-slate-900 text-white">
      {/* Decorative Gradient Orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-skybrand-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purplebrand-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-10 w-64 h-64 bg-orangebrand-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Top Title & Badges */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-skybrand-500/20 via-indigo-500/20 to-purplebrand-500/20 border border-skybrand-400/30 text-skybrand-300 text-xs font-bold tracking-wide shadow-sm animate-pulse">
            <Sparkles className="w-4 h-4 text-orangebrand-400" />
            <span>India's Most Loved Intercity Luxury Bus Booking Platform</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            Book AC Sleeper & Luxury Buses at{' '}
            <span className="bg-gradient-to-r from-orangebrand-400 via-pink-400 to-skybrand-400 bg-clip-text text-transparent">
              Guaranteed Best Fares
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 font-normal">
            Choose from 5,000+ daily departures, real-time seat tracking, premium sleeper cabins, and instant confirmed e-tickets.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs text-slate-300">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Verified Safety Standards</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Instant Seat Confirmation</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-orangebrand-400 fill-orangebrand-400" />
              <span>4.8/5 Star Rated Operators</span>
            </div>
          </div>
        </div>

        {/* Bus Search Form Box */}
        <div className="relative max-w-5xl mx-auto bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-3xl p-5 sm:p-8 shadow-2xl border border-white/20 dark:border-slate-800 text-slate-800 dark:text-white">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              {/* FROM CITY */}
              <div className="relative md:col-span-4">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 mb-1">
                  From City
                </label>
                <div className="relative flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-3.5 py-3 focus-within:ring-2 focus-within:ring-skybrand-500 transition">
                  <MapPin className="w-5 h-5 text-skybrand-500 mr-2.5 shrink-0" />
                  <input
                    type="text"
                    required
                    value={fromCity}
                    onChange={(e) => handleFromChange(e.target.value)}
                    onFocus={() => {
                      setFromSuggestions(cities.filter((c) => c !== toCity));
                      setShowFromDropdown(true);
                    }}
                    placeholder="Departure City"
                    className="w-full bg-transparent font-bold text-slate-900 dark:text-white focus:outline-none text-base"
                  />
                </div>

                {/* Dropdown Suggestions */}
                {showFromDropdown && fromSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700 max-h-48 overflow-y-auto z-50 p-1">
                    {fromSuggestions.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => {
                          setFromCity(city);
                          setShowFromDropdown(false);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-sky-50 dark:hover:bg-slate-700/60 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2"
                      >
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {city}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* SWAP BUTTON */}
              <div className="md:col-span-1 flex justify-center py-1 md:py-0">
                <button
                  type="button"
                  onClick={handleSwap}
                  className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-skybrand-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-skybrand-600 hover:rotate-180 transition-all duration-300 shadow-sm"
                  title="Swap Origin and Destination"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                </button>
              </div>

              {/* TO CITY */}
              <div className="relative md:col-span-4">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 mb-1">
                  To City
                </label>
                <div className="relative flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-3.5 py-3 focus-within:ring-2 focus-within:ring-skybrand-500 transition">
                  <MapPin className="w-5 h-5 text-orangebrand-500 mr-2.5 shrink-0" />
                  <input
                    type="text"
                    required
                    value={toCity}
                    onChange={(e) => handleToChange(e.target.value)}
                    onFocus={() => {
                      setToSuggestions(cities.filter((c) => c !== fromCity));
                      setShowToDropdown(true);
                    }}
                    placeholder="Destination City"
                    className="w-full bg-transparent font-bold text-slate-900 dark:text-white focus:outline-none text-base"
                  />
                </div>

                {/* Dropdown Suggestions */}
                {showToDropdown && toSuggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700 max-h-48 overflow-y-auto z-50 p-1">
                    {toSuggestions.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => {
                          setToCity(city);
                          setShowToDropdown(false);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-orange-50 dark:hover:bg-slate-700/60 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2"
                      >
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {city}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* JOURNEY DATE */}
              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 mb-1">
                  Journey Date
                </label>
                <div className="relative flex items-center bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-3.5 py-3 focus-within:ring-2 focus-within:ring-skybrand-500 transition">
                  <Calendar className="w-5 h-5 text-indigo-500 mr-2.5 shrink-0" />
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={journeyDate}
                    onChange={(e) => setJourneyDate(e.target.value)}
                    className="w-full bg-transparent font-bold text-slate-900 dark:text-white focus:outline-none text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Row: Passengers count & CTA Search Button */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <Users className="w-4 h-4 text-slate-400" />
                <span>Passengers:</span>
                <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                  {[1, 2, 3, 4, 5, 6].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPassengers(num)}
                      className={`w-7 h-7 rounded-lg text-xs font-bold transition ${
                        passengers === num
                          ? 'bg-skybrand-600 text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-orangebrand-500 via-orangebrand-600 to-amber-500 hover:from-orangebrand-600 hover:to-orangebrand-700 text-white font-extrabold text-base rounded-2xl shadow-xl shadow-orangebrand-500/30 hover:shadow-orangebrand-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
              >
                <Search className="w-5 h-5" />
                Search Available Buses
              </button>
            </div>
          </form>
        </div>

        {/* Quick Route Pills */}
        <div className="max-w-4xl mx-auto mt-6 flex flex-wrap items-center justify-center gap-2 text-xs">
          <span className="text-slate-400 font-medium mr-1">Trending:</span>
          {quickRoutes.map((r) => (
            <button
              key={`${r.from}-${r.to}`}
              type="button"
              onClick={() => {
                setFromCity(r.from);
                setToCity(r.to);
                router.push(`/search?from=${encodeURIComponent(r.from)}&to=${encodeURIComponent(r.to)}&date=${journeyDate}&passengers=${passengers}`);
              }}
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-slate-200 hover:text-white transition flex items-center gap-1.5"
            >
              <span>{r.from}</span>
              <span className="text-orangebrand-400">→</span>
              <span>{r.to}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

