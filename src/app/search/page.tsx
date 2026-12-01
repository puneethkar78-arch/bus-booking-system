'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import SeatSelector, { SeatItem } from '@/components/booking/SeatSelector';
import {
  Bus,
  Clock,
  Star,
  Shield,
  Wifi,
  Zap,
  Filter,
  ArrowRight,
  SlidersHorizontal,
  MapPin,
  Calendar,
  Users,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface BusCardData {
  scheduleId: number;
  journeyDate: string;
  departureTime: string;
  arrivalTime: string;
  basePrice: number;
  sleeperPrice: number | null;
  availableSeats: number;
  totalSeats: number;
  bus: {
    id: number;
    name: string;
    busNumber: string;
    rating: number;
    amenities: string[];
    type: {
      name: string;
      category: string;
      isAc: boolean;
      hasUpperDeck: boolean;
    };
    operator: {
      id: number;
      name: string;
      logo: string;
      rating: number;
      reviewCount: number;
    };
  };
  route: {
    id: number;
    sourceCity: string;
    destinationCity: string;
    distanceKm: number;
    durationHours: number;
  };
}

function SearchPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const from = searchParams.get('from') || 'Ahmedabad';
  const to = searchParams.get('to') || 'Mumbai';
  const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
  const passengers = Number(searchParams.get('passengers')) || 1;

  const [buses, setBuses] = useState<BusCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters State
  const [acFilter, setAcFilter] = useState<boolean>(false);
  const [nonAcFilter, setNonAcFilter] = useState<boolean>(false);
  const [sleeperFilter, setSleeperFilter] = useState<boolean>(false);
  const [seaterFilter, setSeaterFilter] = useState<boolean>(false);
  const [departureSlot, setDepartureSlot] = useState<string>('');
  const [selectedOperator, setSelectedOperator] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('price_asc');
  const [availableOperators, setAvailableOperators] = useState<string[]>([]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Active expanded bus seat selector
  const [expandedScheduleId, setExpandedScheduleId] = useState<number | null>(null);
  const [scheduleSeatData, setScheduleSeatData] = useState<any>(null);
  const [loadingSeats, setLoadingSeats] = useState(false);

  const fetchBuses = async () => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams();
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      if (date) params.set('date', date);
      if (acFilter) params.set('ac', 'true');
      if (nonAcFilter) params.set('nonAc', 'true');
      if (sleeperFilter) params.set('sleeper', 'true');
      if (seaterFilter) params.set('seater', 'true');
      if (departureSlot) params.set('departureSlot', departureSlot);
      if (selectedOperator) params.set('operator', selectedOperator);
      if (sortBy) params.set('sortBy', sortBy);

      const res = await fetch(`/api/buses/search?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch buses');
      }

      setBuses(data.buses || []);
      if (data.filters?.operators) {
        setAvailableOperators(data.filters.operators);
      }
    } catch (err: any) {
      setError(err.message || 'Error loading buses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBuses();
  }, [from, to, date, acFilter, nonAcFilter, sleeperFilter, seaterFilter, departureSlot, selectedOperator, sortBy]);

  const handleToggleSeats = async (scheduleId: number) => {
    if (expandedScheduleId === scheduleId) {
      setExpandedScheduleId(null);
      setScheduleSeatData(null);
      return;
    }

    setExpandedScheduleId(scheduleId);
    setLoadingSeats(true);

    try {
      const res = await fetch(`/api/schedules/${scheduleId}/seats`);
      const data = await res.json();
      if (res.ok) {
        setScheduleSeatData(data);
      } else {
        alert(data.error || 'Failed to load seats');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSeats(false);
    }
  };

  const handleProceedToBooking = (
    selectedSeats: SeatItem[],
    boardingPointId: number,
    droppingPointId: number
  ) => {
    if (!expandedScheduleId) return;

    // Save selection in session/query and redirect to checkout
    const seatNumbers = selectedSeats.map((s) => s.seatNumber).join(',');
    const totalFare = selectedSeats.reduce((acc, s) => acc + s.fare, 0);

    router.push(
      `/checkout?scheduleId=${expandedScheduleId}&seats=${seatNumbers}&boardingId=${boardingPointId}&droppingId=${droppingPointId}&amount=${totalFare}`
    );
  };

  const clearAllFilters = () => {
    setAcFilter(false);
    setNonAcFilter(false);
    setSleeperFilter(false);
    setSeaterFilter(false);
    setDepartureSlot('');
    setSelectedOperator('');
    setSortBy('price_asc');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col">
      <Navbar />

      {/* SEARCH HEADER BAR */}
      <div className="bg-gradient-to-r from-navy-950 via-navy-900 to-indigo-950 text-white py-6 px-4 shadow-lg border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orangebrand-500 flex items-center justify-center text-white shadow-md">
              <Bus className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xl font-black">
                <span>{from}</span>
                <span className="text-orangebrand-400">→</span>
                <span>{to}</span>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-300">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-skybrand-400" />
                  {date}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-orangebrand-400" />
                  {passengers} Passenger{passengers > 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push('/#search-section')}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
            >
              Modify Search
            </button>
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="md:hidden px-4 py-2 bg-orangebrand-500 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md"
            >
              <Filter className="w-4 h-4" />
              Filters
            </button>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT AREA: FILTERS SIDEBAR + BUS LIST */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* DESKTOP FILTERS SIDEBAR */}
          <aside
            className={`md:col-span-3 space-y-6 ${
              showMobileFilters ? 'block mb-6' : 'hidden md:block'
            }`}
          >
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6 sticky top-24">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 font-black text-navy-900 dark:text-white text-base">
                  <SlidersHorizontal className="w-4 h-4 text-skybrand-500" />
                  <span>Filters</span>
                </div>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-bold text-skybrand-600 hover:underline"
                >
                  Reset All
                </button>
              </div>

              {/* Bus Type (AC / Non-AC) */}
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Air Conditioning
                </span>
                <div className="space-y-1.5 text-xs font-semibold">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={acFilter}
                      onChange={(e) => setAcFilter(e.target.checked)}
                      className="rounded text-skybrand-600 focus:ring-skybrand-500"
                    />
                    <span>AC Buses</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={nonAcFilter}
                      onChange={(e) => setNonAcFilter(e.target.checked)}
                      className="rounded text-skybrand-600 focus:ring-skybrand-500"
                    />
                    <span>Non-AC Buses</span>
                  </label>
                </div>
              </div>

              {/* Seating Type (Sleeper / Seater) */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Seating Format
                </span>
                <div className="space-y-1.5 text-xs font-semibold">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sleeperFilter}
                      onChange={(e) => setSleeperFilter(e.target.checked)}
                      className="rounded text-skybrand-600 focus:ring-skybrand-500"
                    />
                    <span>Sleeper Berths</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={seaterFilter}
                      onChange={(e) => setSeaterFilter(e.target.checked)}
                      className="rounded text-skybrand-600 focus:ring-skybrand-500"
                    />
                    <span>Push-back Seater</span>
                  </label>
                </div>
              </div>

              {/* Departure Time Slots */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Departure Time
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setDepartureSlot(departureSlot === 'morning' ? '' : 'morning')}
                    className={`p-2.5 rounded-xl border text-center font-bold transition ${
                      departureSlot === 'morning'
                        ? 'border-skybrand-500 bg-sky-50 dark:bg-sky-950/60 text-skybrand-600'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="block text-sm">🌅</span>
                    <span>06 AM - 12 PM</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDepartureSlot(departureSlot === 'afternoon' ? '' : 'afternoon')}
                    className={`p-2.5 rounded-xl border text-center font-bold transition ${
                      departureSlot === 'afternoon'
                        ? 'border-skybrand-500 bg-sky-50 dark:bg-sky-950/60 text-skybrand-600'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="block text-sm">☀️</span>
                    <span>12 PM - 06 PM</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDepartureSlot(departureSlot === 'evening' ? '' : 'evening')}
                    className={`p-2.5 rounded-xl border text-center font-bold transition ${
                      departureSlot === 'evening'
                        ? 'border-skybrand-500 bg-sky-50 dark:bg-sky-950/60 text-skybrand-600'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="block text-sm">🌆</span>
                    <span>06 PM - 11 PM</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDepartureSlot(departureSlot === 'night' ? '' : 'night')}
                    className={`p-2.5 rounded-xl border text-center font-bold transition ${
                      departureSlot === 'night'
                        ? 'border-skybrand-500 bg-sky-50 dark:bg-sky-950/60 text-skybrand-600'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="block text-sm">🌙</span>
                    <span>11 PM - 06 AM</span>
                  </button>
                </div>
              </div>

              {/* Operators Filter */}
              {availableOperators.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Bus Operators
                  </span>
                  <div className="space-y-1.5 text-xs font-semibold max-h-40 overflow-y-auto">
                    {availableOperators.map((op) => (
                      <label key={op} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="operator_filter"
                          checked={selectedOperator === op}
                          onChange={() => setSelectedOperator(selectedOperator === op ? '' : op)}
                          className="rounded text-skybrand-600 focus:ring-skybrand-500"
                        />
                        <span className="truncate">{op}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* BUS LIST COLUMN */}
          <main className="md:col-span-9 space-y-4">
            {/* Sorting Header Bar */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-200">
                {buses.length} Bus{buses.length !== 1 ? 'es' : ''} available
              </span>

              <div className="flex items-center gap-2">
                <span className="text-slate-400 font-medium">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  <option value="price_asc">Lowest Price</option>
                  <option value="price_desc">Highest Price</option>
                  <option value="rating_desc">Highest Rating</option>
                  <option value="earliest">Earliest Departure</option>
                  <option value="duration">Shortest Journey</option>
                </select>
              </div>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="py-20 text-center space-y-3">
                <div className="w-12 h-12 border-4 border-skybrand-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-sm font-bold text-slate-500">Searching buses on route...</p>
              </div>
            )}

            {/* Error or Empty State */}
            {!loading && buses.length === 0 && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mx-auto">
                  <Bus className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-navy-900 dark:text-white">No Buses Found</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  No active bus schedules matched your filters for {from} to {to} on {date}. Try adjusting your date or clearing active filters.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-6 py-2.5 bg-skybrand-600 text-white rounded-xl text-xs font-bold hover:bg-skybrand-700 transition"
                >
                  Reset All Filters
                </button>
              </div>
            )}

            {/* BUS CARDS LIST */}
            {!loading &&
              buses.map((busCard) => {
                const isExpanded = expandedScheduleId === busCard.scheduleId;

                return (
                  <div
                    key={busCard.scheduleId}
                    className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg transition-all overflow-hidden"
                  >
                    {/* Main Card Row */}
                    <div className="p-6">
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                        {/* Operator & Type (Col 4) */}
                        <div className="lg:col-span-4 space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-base font-black text-navy-900 dark:text-white">
                              {busCard.bus.operator.name}
                            </span>
                            <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500 text-white text-[11px] font-extrabold shadow-sm">
                              <Star className="w-3 h-3 fill-white" />
                              <span>{busCard.bus.rating.toFixed(1)}</span>
                            </div>
                          </div>

                          <span className="block text-xs font-semibold text-skybrand-600 dark:text-skybrand-400">
                            {busCard.bus.type.name}
                          </span>

                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {busCard.bus.amenities.slice(0, 3).map((am, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-medium"
                              >
                                {am}
                              </span>
                            ))}
                            {busCard.bus.amenities.length > 3 && (
                              <span className="text-[10px] text-slate-400 font-semibold">
                                +{busCard.bus.amenities.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Timing and Route Duration (Col 5) */}
                        <div className="lg:col-span-5 flex items-center justify-between gap-3 text-center">
                          {/* Departure */}
                          <div className="text-left">
                            <span className="text-xl font-black text-navy-900 dark:text-white block">
                              {busCard.departureTime}
                            </span>
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block truncate max-w-[100px]">
                              {busCard.route.sourceCity}
                            </span>
                          </div>

                          {/* Duration Graphic */}
                          <div className="flex-1 flex flex-col items-center">
                            <span className="text-[11px] font-bold text-slate-400 mb-1">
                              {busCard.route.durationHours} hrs
                            </span>
                            <div className="w-full flex items-center gap-1">
                              <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600" />
                              <div className="flex-1 h-0.5 bg-slate-200 dark:bg-slate-700 relative">
                                <Bus className="w-3.5 h-3.5 text-orangebrand-500 absolute -top-1.5 left-1/2 -translate-x-1/2" />
                              </div>
                              <div className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600" />
                            </div>
                            <span className="text-[10px] text-slate-400 mt-1">
                              {busCard.route.distanceKm} km
                            </span>
                          </div>

                          {/* Arrival */}
                          <div className="text-right">
                            <span className="text-xl font-black text-navy-900 dark:text-white block">
                              {busCard.arrivalTime}
                            </span>
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block truncate max-w-[100px]">
                              {busCard.route.destinationCity}
                            </span>
                          </div>
                        </div>

                        {/* Price & CTA Button (Col 3) */}
                        <div className="lg:col-span-3 flex lg:flex-col items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800">
                          <div className="text-left lg:text-right">
                            <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">
                              Starts at
                            </span>
                            <span className="text-2xl font-black text-navy-900 dark:text-white">
                              ₹{busCard.basePrice}
                            </span>
                            <span
                              className={`block text-[11px] font-bold ${
                                busCard.availableSeats <= 5
                                  ? 'text-rose-500 font-extrabold'
                                  : 'text-emerald-600 dark:text-emerald-400'
                              }`}
                            >
                              {busCard.availableSeats} Seats Left
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleSeats(busCard.scheduleId)}
                            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition flex items-center gap-1.5 shadow-md ${
                              isExpanded
                                ? 'bg-slate-800 text-white'
                                : 'bg-gradient-to-r from-orangebrand-500 to-amber-500 hover:from-orangebrand-600 hover:to-orangebrand-700 text-white shadow-orangebrand-500/20'
                            }`}
                          >
                            <span>{isExpanded ? 'Hide Seats' : 'View Seats'}</span>
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* EXPANDED INTERACTIVE SEAT SELECTION DRAWER */}
                    {isExpanded && (
                      <div className="p-4 sm:p-6 bg-slate-100/70 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 animate-fadeIn">
                        {loadingSeats || !scheduleSeatData ? (
                          <div className="py-12 text-center">
                            <div className="w-8 h-8 border-3 border-skybrand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                            <p className="text-xs font-semibold text-slate-500">
                              Loading real-time bus seating arrangement...
                            </p>
                          </div>
                        ) : (
                          <SeatSelector
                            scheduleId={busCard.scheduleId}
                            busName={busCard.bus.name}
                            hasUpperDeck={busCard.bus.type.hasUpperDeck}
                            seats={scheduleSeatData.seats}
                            boardingPoints={scheduleSeatData.boardingPoints}
                            droppingPoints={scheduleSeatData.droppingPoints}
                            departureTime={busCard.departureTime}
                            onProceed={handleProceedToBooking}
                          />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm font-bold">Loading bus search...</div>}>
      <SearchPageContent />
    </Suspense>
  );
}

