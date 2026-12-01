'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';
import {
  Printer,
  Download,
  AlertTriangle,
  CheckCircle2,
  Bus,
  Clock,
  Calendar,
  MapPin,
  User,
  ShieldCheck,
  Share2,
  XCircle,
  ArrowRight,
  PhoneCall,
} from 'lucide-react';

export default function TicketPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const bookingId = params.bookingId as string;
  const isNew = searchParams.get('new') === 'true';

  const [ticket, setTicket] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');

  // Cancellation state
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('Change of travel plans');
  const [cancelling, setCancelling] = useState(false);
  const [cancelMessage, setCancelMessage] = useState('');

  const ticketRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isNew) {
      // Trigger celebratory confetti
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [isNew]);

  const fetchTicket = async () => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch ticket');
      }
      setTicket(data.booking);

      // Generate real QR code pointing to ticket verification endpoint
      const verifyUrl = `${window.location.origin}/verify/${bookingId}`;
      const qrUrl = await QRCode.toDataURL(verifyUrl, {
        width: 180,
        margin: 1,
        color: {
          dark: '#0b132b',
          light: '#ffffff',
        },
      });
      setQrDataUrl(qrUrl);
    } catch (err: any) {
      setError(err.message || 'Error loading booking');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (bookingId) {
      fetchTicket();
    }
  }, [bookingId]);

  const handlePrint = () => {
    window.print();
  };

  const handleCancelBooking = async () => {
    setCancelling(true);
    setCancelMessage('');

    try {
      const res = await fetch(`/api/bookings/${bookingId}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: cancelReason }),
      });
      const data = await res.json();
      setCancelling(false);

      if (!res.ok) {
        alert(data.error || 'Failed to cancel booking');
        return;
      }

      setCancelModalOpen(false);
      setCancelMessage(data.message || 'Booking cancelled successfully.');
      fetchTicket();
    } catch (err: any) {
      setCancelling(false);
      alert(err.message || 'Error cancelling booking');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center py-24">
          <div className="w-10 h-10 border-4 border-skybrand-500 border-t-transparent rounded-full animate-spin" />
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar />
        <div className="flex-1 max-w-md mx-auto py-24 px-4 text-center space-y-4">
          <XCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-xl font-bold">Ticket Not Found</h2>
          <p className="text-xs text-slate-500">
            We could not find a booking matching ID "{bookingId}".
          </p>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-2.5 bg-skybrand-600 text-white rounded-xl text-xs font-bold"
          >
            Back to Home
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const isCancelled = ticket.booking_status === 'cancelled';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col">
      <Navbar />

      <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8">
        {/* Top Notification / New Booking Banner */}
        {isNew && !isCancelled && (
          <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-3xl text-emerald-800 dark:text-emerald-300 flex items-center justify-between no-print animate-fadeIn">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-500 shrink-0" />
              <div>
                <h4 className="text-sm font-extrabold">Booking Confirmed & Seat Reserved!</h4>
                <p className="text-xs text-emerald-600 dark:text-emerald-400">
                  Your electronic bus ticket has been issued. An SMS and email confirmation have been sent to{' '}
                  <span className="font-bold">{ticket.contact_email}</span>.
                </p>
              </div>
            </div>
          </div>
        )}

        {cancelMessage && (
          <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-3xl text-amber-800 dark:text-amber-300 text-xs font-bold no-print">
            {cancelMessage}
          </div>
        )}

        {/* Action Buttons Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 no-print">
          <div>
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">
              Digital E-Ticket
            </span>
            <span className="text-xl font-black text-navy-900 dark:text-white font-mono">
              {ticket.booking_id}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2.5 bg-navy-900 hover:bg-navy-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-md"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>

            {!isCancelled && (
              <button
                onClick={() => setCancelModalOpen(true)}
                className="px-4 py-2.5 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 text-rose-600 dark:text-rose-300 border border-rose-200 dark:border-rose-800 rounded-xl text-xs font-bold transition"
              >
                Cancel Ticket
              </button>
            )}
          </div>
        </div>

        {/* DIGITAL TICKET CONTAINER (Crisp printable vector styling) */}
        <div
          ref={ticketRef}
          className="ticket-container bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden text-slate-800 dark:text-slate-100"
        >
          {/* Ticket Header Ribbon */}
          <div className={`p-6 text-white ${
            isCancelled
              ? 'bg-rose-600'
              : 'bg-gradient-to-r from-navy-950 via-indigo-900 to-sky-700'
          }`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/20">
                  <Bus className="w-7 h-7" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-black tracking-tight text-white">TRAVELLIO</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-white/20 font-bold uppercase tracking-wider">
                      E-Ticket
                    </span>
                  </div>
                  <span className="text-xs text-sky-200">Official Passenger Travel Pass</span>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/10 text-white font-mono text-xs font-bold mb-1">
                  <span>PNR: {ticket.booking_id}</span>
                </div>
                <div className="text-xs font-bold text-white/90">
                  Status:{' '}
                  <span className={isCancelled ? 'text-white underline' : 'text-emerald-300 uppercase'}>
                    {ticket.booking_status.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Cancellation Alert Banner on Ticket if Cancelled */}
          {isCancelled && (
            <div className="p-4 bg-rose-50 text-rose-800 text-xs font-bold border-b border-rose-200 text-center">
              ⚠️ THIS TICKET HAS BEEN CANCELLED. Refund amount: ₹{ticket.refund_amount} processed.
            </div>
          )}

          {/* Ticket Body Content */}
          <div className="p-6 sm:p-8 space-y-6">
            {/* Route & Timing Large Overview */}
            <div className="p-6 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Source */}
                <div className="md:col-span-4">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Origin & Departure
                  </span>
                  <span className="text-2xl font-black text-navy-900 dark:text-white block mt-0.5">
                    {ticket.departure_time}
                  </span>
                  <span className="text-base font-bold text-slate-700 dark:text-slate-200 block">
                    {ticket.source_city}
                  </span>
                  <span className="text-xs text-skybrand-600 dark:text-skybrand-400 font-semibold block mt-1">
                    📍 {ticket.boarding_name || 'Main Bus Station'}
                  </span>
                  {ticket.boarding_landmark && (
                    <span className="text-[11px] text-slate-400 block">{ticket.boarding_landmark}</span>
                  )}
                </div>

                {/* Journey Graphic */}
                <div className="md:col-span-4 text-center space-y-1">
                  <span className="text-xs font-bold text-slate-400">
                    {ticket.journey_date}
                  </span>
                  <div className="flex items-center justify-center gap-2">
                    <div className="h-0.5 flex-1 bg-slate-200 dark:bg-slate-700" />
                    <span className="text-[11px] px-2.5 py-1 rounded-full bg-slate-200 dark:bg-slate-700 font-semibold text-slate-600 dark:text-slate-300">
                      {ticket.duration_hours} hrs ({ticket.distance_km} km)
                    </span>
                    <div className="h-0.5 flex-1 bg-slate-200 dark:bg-slate-700" />
                  </div>
                  <span className="text-[11px] font-bold text-orangebrand-500 block">
                    Direct Highway Route
                  </span>
                </div>

                {/* Destination */}
                <div className="md:col-span-4 text-left md:text-right">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Destination & Arrival
                  </span>
                  <span className="text-2xl font-black text-navy-900 dark:text-white block mt-0.5">
                    {ticket.arrival_time}
                  </span>
                  <span className="text-base font-bold text-slate-700 dark:text-slate-200 block">
                    {ticket.destination_city}
                  </span>
                  <span className="text-xs text-orangebrand-600 dark:text-orangebrand-400 font-semibold block mt-1">
                    📍 {ticket.dropping_name || 'Main Dropping Point'}
                  </span>
                  {ticket.dropping_landmark && (
                    <span className="text-[11px] text-slate-400 block">{ticket.dropping_landmark}</span>
                  )}
                </div>
              </div>
            </div>

            {/* Bus & Operator Details */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 text-xs">
              <div>
                <span className="text-slate-400 block mb-0.5">Bus Operator</span>
                <span className="font-bold text-navy-900 dark:text-white">{ticket.operator_name}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Coach Model</span>
                <span className="font-bold text-navy-900 dark:text-white">{ticket.bus_name}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Bus Number</span>
                <span className="font-mono font-bold text-navy-900 dark:text-white">{ticket.bus_number}</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Class / Category</span>
                <span className="font-bold text-skybrand-600 dark:text-skybrand-400">{ticket.bus_type_name}</span>
              </div>
            </div>

            {/* Passengers & Seats Table */}
            <div>
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-2">
                Passenger & Berth Allocations
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                      <th className="py-2.5 font-bold">#</th>
                      <th className="py-2.5 font-bold">Passenger Name</th>
                      <th className="py-2.5 font-bold">Age</th>
                      <th className="py-2.5 font-bold">Gender</th>
                      <th className="py-2.5 font-bold">Assigned Berth</th>
                      <th className="py-2.5 font-bold">Deck</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold">
                    {ticket.passengers.map((p: any, i: number) => (
                      <tr key={p.id}>
                        <td className="py-2.5 text-slate-400">{i + 1}</td>
                        <td className="py-2.5 text-navy-900 dark:text-white font-bold">{p.full_name}</td>
                        <td className="py-2.5">{p.age} Yrs</td>
                        <td className="py-2.5">{p.gender}</td>
                        <td className="py-2.5">
                          <span className="px-2.5 py-0.5 rounded-md bg-sky-100 dark:bg-sky-950 text-skybrand-700 dark:text-skybrand-300 font-black font-mono">
                            {p.seat_number}
                          </span>
                        </td>
                        <td className="py-2.5 uppercase text-slate-500">{p.seat_deck} Deck</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Bottom Row: Fare Breakdown + Verification QR Code */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 pt-4 border-t border-slate-200 dark:border-slate-800 items-center">
              {/* Fare & Contact (Col 8) */}
              <div className="sm:col-span-8 space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-500">
                  <span>Base Ticket Fare:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">₹{ticket.total_amount}</span>
                </div>
                {ticket.discount_amount > 0 && (
                  <div className="flex items-center justify-between text-emerald-600 font-bold">
                    <span>Promo Coupon Discount ({ticket.coupon_code}):</span>
                    <span>-₹{ticket.discount_amount}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-base font-black text-navy-900 dark:text-white pt-1 border-t border-slate-100 dark:border-slate-800">
                  <span>Total Paid:</span>
                  <span className="text-xl">₹{ticket.final_amount}</span>
                </div>
                <div className="text-[11px] text-slate-400 pt-2 space-y-0.5">
                  <p>Booked on: {new Date(ticket.created_at).toLocaleString()}</p>
                  <p>Contact: {ticket.contact_name} ({ticket.contact_phone})</p>
                  {ticket.payment && (
                    <p className="font-mono">
                      Txn: {ticket.payment.transaction_id} ({ticket.payment.payment_method.toUpperCase()})
                    </p>
                  )}
                </div>
              </div>

              {/* Real Verifiable QR Code (Col 4) */}
              <div className="sm:col-span-4 flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800 text-center">
                {qrDataUrl && (
                  <img
                    src={qrDataUrl}
                    alt="Ticket Verification QR Code"
                    className="w-32 h-32 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 bg-white p-1"
                  />
                )}
                <span className="text-[10px] font-bold text-slate-500 mt-2 block">
                  Scan to Verify Ticket Validity
                </span>
                <span className="text-[9px] text-emerald-600 font-mono font-bold">
                  VERIFIED BY TRAVELLIO
                </span>
              </div>
            </div>

            {/* Important Instructions Box */}
            <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 space-y-1">
              <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                Important Passenger Guidelines:
              </span>
              <p>• Please report to your boarding location at least 15 minutes before scheduled departure time.</p>
              <p>• Carry a valid Government Photo ID (Aadhaar / Voter ID / Driving License) for conductor verification.</p>
              <p>• Luggage allowance: Up to 20 kg per passenger included without additional surcharge.</p>
              <p>• 24x7 Travellio Support Helpline: +91 1800-TRAVELLIO (Toll-Free) or email support@travellio.com.</p>
            </div>
          </div>
        </div>
      </div>

      {/* CANCELLATION MODAL */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="text-lg font-black text-navy-900 dark:text-white">Cancel Booking?</h3>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Are you sure you want to cancel booking <span className="font-bold">{ticket.booking_id}</span>?
              According to cancellation rules, an instant 90% simulated refund of{' '}
              <span className="font-bold text-emerald-600">₹{Math.round(ticket.final_amount * 0.9)}</span> will be credited.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Reason for Cancellation
              </label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
              >
                <option value="Change of travel plans">Change of travel plans</option>
                <option value="Selected wrong date or route">Selected wrong date or route</option>
                <option value="Personal emergency">Personal emergency</option>
                <option value="Found alternative transport">Found alternative transport</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-navy-900"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelBooking}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-2"
              >
                {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

