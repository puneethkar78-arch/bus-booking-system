'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import {
  ShieldCheck,
  XCircle,
  Bus,
  Calendar,
  Clock,
  User,
  ArrowRight,
  CheckCircle,
} from 'lucide-react';

export default function VerifyTicketPage() {
  const params = useParams();
  const router = useRouter();
  const bookingId = params.bookingId as string;

  const [ticket, setTicket] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (bookingId) {
      fetch(`/api/bookings/${bookingId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setTicket(data.booking);
          } else {
            setError(data.error || 'Invalid booking reference');
          }
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }
  }, [bookingId]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col">
      <Navbar />

      <div className="flex-1 max-w-lg w-full mx-auto px-4 py-12 flex flex-col justify-center">
        {loading ? (
          <div className="text-center py-12 space-y-3">
            <div className="w-10 h-10 border-4 border-skybrand-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs font-bold text-slate-400">Verifying ticket in Travellio Registry...</p>
          </div>
        ) : error || !ticket ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <XCircle className="w-10 h-10" />
            </div>
            <h2 className="text-xl font-black text-navy-900 dark:text-white">Ticket Verification Failed</h2>
            <p className="text-xs text-slate-500">
              No authentic bus booking was found with booking code <span className="font-mono font-bold">{bookingId}</span>.
            </p>
            <button
              onClick={() => router.push('/')}
              className="px-6 py-2.5 bg-skybrand-600 text-white font-bold rounded-xl text-xs"
            >
              Back to Home
            </button>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
            {/* Status Header */}
            <div className="text-center space-y-2">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto shadow-md ${
                  ticket.booking_status === 'confirmed'
                    ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                    : 'bg-rose-500 text-white shadow-rose-500/20'
                }`}
              >
                {ticket.booking_status === 'confirmed' ? (
                  <ShieldCheck className="w-8 h-8" />
                ) : (
                  <XCircle className="w-8 h-8" />
                )}
              </div>
              <h2 className="text-xl font-black text-navy-900 dark:text-white">
                {ticket.booking_status === 'confirmed' ? 'Verified Authentic E-Ticket' : 'Ticket Cancelled'}
              </h2>
              <span className="font-mono text-xs font-bold px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-300 inline-block">
                PNR: {ticket.booking_id}
              </span>
            </div>

            {/* Itinerary details */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700 space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                <span className="text-slate-400">Route:</span>
                <span className="font-bold text-navy-900 dark:text-white">
                  {ticket.source_city} → {ticket.destination_city}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                <span className="text-slate-400">Journey Date:</span>
                <span className="font-bold text-navy-900 dark:text-white">{ticket.journey_date}</span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                <span className="text-slate-400">Departure Time:</span>
                <span className="font-bold text-navy-900 dark:text-white">{ticket.departure_time}</span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
                <span className="text-slate-400">Bus Operator:</span>
                <span className="font-bold text-navy-900 dark:text-white">{ticket.operator_name}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Bus Number:</span>
                <span className="font-mono font-bold text-navy-900 dark:text-white">{ticket.bus_number}</span>
              </div>
            </div>

            {/* Passengers & Seats */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Passengers
              </span>
              <div className="space-y-1.5">
                {ticket.passengers.map((p: any) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs font-semibold"
                  >
                    <span>{p.full_name} ({p.age} Yrs, {p.gender})</span>
                    <span className="px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950 text-skybrand-600 font-bold font-mono">
                      Seat {p.seat_number}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 text-center">
              <button
                onClick={() => router.push(`/ticket/${ticket.booking_id}`)}
                className="w-full py-3 bg-navy-900 hover:bg-navy-800 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2"
              >
                <span>View Full E-Ticket</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

