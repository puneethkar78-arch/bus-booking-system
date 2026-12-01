'use client';

import React, { useState } from 'react';
import {
  Check,
  X,
  User,
  ShieldCheck,
  ChevronRight,
  MapPin,
  Clock,
  Layers,
  Heart,
  Disc,
} from 'lucide-react';

export interface SeatItem {
  id: number;
  seatNumber: string;
  deck: 'lower' | 'upper';
  seatType: 'seater' | 'sleeper';
  row: number;
  col: number;
  isWindow: boolean;
  isLadies: boolean;
  fare: number;
  isBooked: boolean;
}

interface BoardingPoint {
  id: number;
  location_name: string;
  landmark: string;
  time_offset_minutes: number;
}

interface DroppingPoint {
  id: number;
  location_name: string;
  landmark: string;
  time_offset_minutes: number;
}

interface SeatSelectorProps {
  scheduleId: number;
  busName: string;
  hasUpperDeck: boolean;
  seats: SeatItem[];
  boardingPoints: BoardingPoint[];
  droppingPoints: DroppingPoint[];
  departureTime: string;
  onProceed: (selectedSeats: SeatItem[], boardingId: number, droppingId: number) => void;
}

export default function SeatSelector({
  busName,
  hasUpperDeck,
  seats,
  boardingPoints,
  droppingPoints,
  departureTime,
  onProceed,
}: SeatSelectorProps) {
  const [activeDeck, setActiveDeck] = useState<'lower' | 'upper'>('lower');
  const [selectedSeats, setSelectedSeats] = useState<SeatItem[]>([]);
  const [selectedBoardingId, setSelectedBoardingId] = useState<number>(
    boardingPoints[0]?.id || 0
  );
  const [selectedDroppingId, setSelectedDroppingId] = useState<number>(
    droppingPoints[0]?.id || 0
  );

  const lowerDeckSeats = seats.filter((s) => s.deck === 'lower');
  const upperDeckSeats = seats.filter((s) => s.deck === 'upper');

  const toggleSeat = (seat: SeatItem) => {
    if (seat.isBooked) return;

    const isSelected = selectedSeats.some((s) => s.seatNumber === seat.seatNumber);
    if (isSelected) {
      setSelectedSeats(selectedSeats.filter((s) => s.seatNumber !== seat.seatNumber));
    } else {
      if (selectedSeats.length >= 6) {
        alert('You can select a maximum of 6 seats per booking.');
        return;
      }
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const totalAmount = selectedSeats.reduce((acc, s) => acc + s.fare, 0);

  // Group seats by row for the active deck
  const currentDeckSeats = activeDeck === 'lower' ? lowerDeckSeats : upperDeckSeats;
  const maxRow = Math.max(...currentDeckSeats.map((s) => s.row), 1);
  const rows = Array.from({ length: maxRow }, (_, i) => i + 1);

  // Helper to calculate landmark time
  const calculatePointTime = (depTime: string, offsetMin: number) => {
    const [h, m] = depTime.split(':').map(Number);
    const date = new Date();
    date.setHours(h, m + offsetMin, 0, 0);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-900/90 rounded-3xl p-4 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl transition-all">
      {/* Top Header & Deck Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="text-xl font-black text-navy-900 dark:text-white flex items-center gap-2">
            <span>Select Your Preferred Seats</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-skybrand-100 dark:bg-skybrand-900/50 text-skybrand-700 dark:text-skybrand-300">
              {busName}
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Click on available green berths to choose. Live seats updated from database.
          </p>
        </div>

        {/* Deck Toggle Tabs (if upper deck exists) */}
        {hasUpperDeck && (
          <div className="flex items-center gap-1 p-1 bg-slate-200/80 dark:bg-slate-800 rounded-2xl">
            <button
              type="button"
              onClick={() => setActiveDeck('lower')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition ${
                activeDeck === 'lower'
                  ? 'bg-white dark:bg-slate-700 text-skybrand-600 dark:text-skybrand-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-navy-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Lower Deck ({lowerDeckSeats.filter((s) => !s.isBooked).length} Free)
            </button>
            <button
              type="button"
              onClick={() => setActiveDeck('upper')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl transition ${
                activeDeck === 'upper'
                  ? 'bg-white dark:bg-slate-700 text-purplebrand-600 dark:text-purplebrand-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-navy-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Upper Deck ({upperDeckSeats.filter((s) => !s.isBooked).length} Free)
            </button>
          </div>
        )}
      </div>

      {/* Seat Color Legend (as requested: Green=Available, Red=Booked, Blue=Selected, Grey=Unavailable) */}
      <div className="flex flex-wrap items-center gap-4 sm:gap-6 py-4 px-2 text-xs font-semibold border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-md bg-emerald-500 border-2 border-emerald-600 shadow-sm" />
          <span>Available (Green)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-md bg-rose-500 border-2 border-rose-600 shadow-sm" />
          <span>Booked (Red)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-md bg-sky-500 border-2 border-sky-600 shadow-sm" />
          <span>Selected (Blue)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-md bg-pink-400 border-2 border-pink-500 flex items-center justify-center text-[9px] text-white">
            ♀
          </div>
          <span>Ladies Quota</span>
        </div>
      </div>

      {/* Main Layout Area: Realistic Bus Layout (Left) + Selection Summary & Points (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        {/* BUS FRAME */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full max-w-md bg-white dark:bg-slate-800/90 rounded-[2.5rem] p-6 border-4 border-slate-300 dark:border-slate-700 shadow-inner relative">
            {/* Front Bus Cabin Header */}
            <div className="flex items-center justify-between pb-4 mb-4 border-b-2 border-dashed border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase tracking-wider">
                <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                <span>Front of Bus ({activeDeck.toUpperCase()} DECK)</span>
              </div>

              {/* Steering Wheel / Driver Position (Lower deck only) */}
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-300 text-xs font-bold">
                <span className="text-[10px] tracking-wide">DRIVER</span>
                <div className="w-5 h-5 rounded-full border-2 border-slate-400 flex items-center justify-center">
                  <div className="w-2.5 h-1 bg-slate-400" />
                </div>
              </div>
            </div>

            {/* SEATS GRID */}
            <div className="space-y-3.5 py-2">
              {rows.map((rowNum) => {
                const rowSeats = currentDeckSeats.filter((s) => s.row === rowNum);
                const leftSeat = rowSeats.find((s) => s.col === 1);
                const midSeat = rowSeats.find((s) => s.col === 2);
                const rightSeat = rowSeats.find((s) => s.col === 3 || s.col === 4);

                return (
                  <div key={rowNum} className="flex items-center justify-between gap-4">
                    {/* Left Single Berth / Seat (Column 1) */}
                    <div className="w-24">
                      {leftSeat ? (
                        <button
                          type="button"
                          disabled={leftSeat.isBooked}
                          onClick={() => toggleSeat(leftSeat)}
                          className={`w-full py-2.5 px-2 rounded-xl text-xs font-black transition-all duration-200 flex flex-col items-center justify-center relative shadow-sm ${
                            leftSeat.isBooked
                              ? 'bg-rose-500/90 text-white cursor-not-allowed opacity-80'
                              : selectedSeats.some((s) => s.seatNumber === leftSeat.seatNumber)
                              ? 'bg-sky-500 text-white ring-2 ring-sky-300 scale-105 shadow-md shadow-sky-500/30'
                              : leftSeat.isLadies
                              ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                              : 'bg-emerald-500 text-white hover:bg-emerald-600 hover:scale-[1.02]'
                          } ${leftSeat.seatType === 'sleeper' ? 'h-14' : 'h-11'}`}
                        >
                          {/* Pillow indicator for sleeper */}
                          {leftSeat.seatType === 'sleeper' && (
                            <div className="w-8 h-1.5 bg-white/40 rounded-full mb-1" />
                          )}
                          <div className="flex items-center gap-1">
                            <span>{leftSeat.seatNumber}</span>
                            {leftSeat.isLadies && !leftSeat.isBooked && (
                              <span className="text-[10px] text-pink-200">♀</span>
                            )}
                          </div>
                          <span className="text-[10px] font-medium opacity-90">₹{leftSeat.fare}</span>
                        </button>
                      ) : (
                        <div className="w-full h-11" />
                      )}
                    </div>

                    {/* Central Walking Aisle */}
                    <div className="flex-1 flex items-center justify-center">
                      <div className="text-[10px] font-semibold text-slate-300 dark:text-slate-600 tracking-widest uppercase">
                        AISLE
                      </div>
                    </div>

                    {/* Right Double Berths / Seats (Columns 2 & 3) */}
                    <div className="flex items-center gap-2">
                      {midSeat && (
                        <button
                          type="button"
                          disabled={midSeat.isBooked}
                          onClick={() => toggleSeat(midSeat)}
                          className={`w-20 py-2.5 px-2 rounded-xl text-xs font-black transition-all duration-200 flex flex-col items-center justify-center relative shadow-sm ${
                            midSeat.isBooked
                              ? 'bg-rose-500/90 text-white cursor-not-allowed opacity-80'
                              : selectedSeats.some((s) => s.seatNumber === midSeat.seatNumber)
                              ? 'bg-sky-500 text-white ring-2 ring-sky-300 scale-105 shadow-md shadow-sky-500/30'
                              : midSeat.isLadies
                              ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                              : 'bg-emerald-500 text-white hover:bg-emerald-600 hover:scale-[1.02]'
                          } ${midSeat.seatType === 'sleeper' ? 'h-14' : 'h-11'}`}
                        >
                          {midSeat.seatType === 'sleeper' && (
                            <div className="w-8 h-1.5 bg-white/40 rounded-full mb-1" />
                          )}
                          <div className="flex items-center gap-1">
                            <span>{midSeat.seatNumber}</span>
                            {midSeat.isLadies && !midSeat.isBooked && (
                              <span className="text-[10px] text-pink-200">♀</span>
                            )}
                          </div>
                          <span className="text-[10px] font-medium opacity-90">₹{midSeat.fare}</span>
                        </button>
                      )}

                      {rightSeat && (
                        <button
                          type="button"
                          disabled={rightSeat.isBooked}
                          onClick={() => toggleSeat(rightSeat)}
                          className={`w-20 py-2.5 px-2 rounded-xl text-xs font-black transition-all duration-200 flex flex-col items-center justify-center relative shadow-sm ${
                            rightSeat.isBooked
                              ? 'bg-rose-500/90 text-white cursor-not-allowed opacity-80'
                              : selectedSeats.some((s) => s.seatNumber === rightSeat.seatNumber)
                              ? 'bg-sky-500 text-white ring-2 ring-sky-300 scale-105 shadow-md shadow-sky-500/30'
                              : rightSeat.isLadies
                              ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                              : 'bg-emerald-500 text-white hover:bg-emerald-600 hover:scale-[1.02]'
                          } ${rightSeat.seatType === 'sleeper' ? 'h-14' : 'h-11'}`}
                        >
                          {rightSeat.seatType === 'sleeper' && (
                            <div className="w-8 h-1.5 bg-white/40 rounded-full mb-1" />
                          )}
                          <div className="flex items-center gap-1">
                            <span>{rightSeat.seatNumber}</span>
                            {rightSeat.isLadies && !rightSeat.isBooked && (
                              <span className="text-[10px] text-pink-200">♀</span>
                            )}
                          </div>
                          <span className="text-[10px] font-medium opacity-90">₹{rightSeat.fare}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Rear of Bus */}
            <div className="pt-4 mt-2 border-t-2 border-dashed border-slate-200 dark:border-slate-700 text-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Rear of Bus
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR: Boarding/Dropping selection & Price Summary */}
        <div className="lg:col-span-5 space-y-6">
          {/* Selected Seats Badges */}
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
            <h4 className="text-sm font-bold text-navy-900 dark:text-white mb-3">
              Selected Seats ({selectedSeats.length})
            </h4>

            {selectedSeats.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                Please click on the bus seats to select your berths
              </p>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {selectedSeats.map((s) => (
                    <div
                      key={s.seatNumber}
                      className="px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 flex items-center gap-2"
                    >
                      <span className="text-xs font-black text-sky-700 dark:text-sky-300">
                        {s.seatNumber} ({s.deck.toUpperCase()})
                      </span>
                      <span className="text-xs text-slate-500 font-semibold">₹{s.fare}</span>
                      <button
                        type="button"
                        onClick={() => toggleSeat(s)}
                        className="text-slate-400 hover:text-rose-500 ml-1"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-600 dark:text-slate-300">Base Fare:</span>
                  <span className="font-black text-lg text-navy-900 dark:text-white">₹{totalAmount}</span>
                </div>
              </div>
            )}
          </div>

          {/* Boarding Point Selection */}
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-3">
            <h4 className="text-sm font-bold text-navy-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-skybrand-500" />
              <span>Select Boarding Point</span>
            </h4>

            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {boardingPoints.map((bp) => (
                <label
                  key={bp.id}
                  className={`flex items-start gap-3 p-3 rounded-xl border text-xs cursor-pointer transition ${
                    selectedBoardingId === bp.id
                      ? 'border-skybrand-500 bg-sky-50/70 dark:bg-sky-950/40 text-navy-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="boarding"
                    checked={selectedBoardingId === bp.id}
                    onChange={() => setSelectedBoardingId(bp.id)}
                    className="mt-0.5 text-skybrand-600 focus:ring-skybrand-500"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{bp.location_name}</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] font-mono">
                        {calculatePointTime(departureTime, bp.time_offset_minutes)}
                      </span>
                    </div>
                    {bp.landmark && <span className="text-[11px] text-slate-400 block">{bp.landmark}</span>}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Dropping Point Selection */}
          <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-3">
            <h4 className="text-sm font-bold text-navy-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-orangebrand-500" />
              <span>Select Dropping Point</span>
            </h4>

            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {droppingPoints.map((dp) => (
                <label
                  key={dp.id}
                  className={`flex items-start gap-3 p-3 rounded-xl border text-xs cursor-pointer transition ${
                    selectedDroppingId === dp.id
                      ? 'border-orangebrand-500 bg-orange-50/70 dark:bg-orange-950/40 text-navy-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="dropping"
                    checked={selectedDroppingId === dp.id}
                    onChange={() => setSelectedDroppingId(dp.id)}
                    className="mt-0.5 text-orangebrand-600 focus:ring-orangebrand-500"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{dp.location_name}</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] font-mono">
                        {calculatePointTime(departureTime, dp.time_offset_minutes)}
                      </span>
                    </div>
                    {dp.landmark && <span className="text-[11px] text-slate-400 block">{dp.landmark}</span>}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* PROCEED BUTTON */}
          <button
            type="button"
            disabled={selectedSeats.length === 0}
            onClick={() => onProceed(selectedSeats, selectedBoardingId, selectedDroppingId)}
            className={`w-full py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 shadow-xl ${
              selectedSeats.length > 0
                ? 'bg-gradient-to-r from-orangebrand-500 via-orangebrand-600 to-amber-500 text-white hover:scale-[1.02] shadow-orangebrand-500/25 cursor-pointer'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed shadow-none'
            }`}
          >
            <span>Continue with {selectedSeats.length} Seat{selectedSeats.length > 1 ? 's' : ''} (₹{totalAmount})</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
