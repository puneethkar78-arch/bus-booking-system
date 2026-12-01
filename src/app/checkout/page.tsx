'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import {
  Bus,
  Calendar,
  Clock,
  ShieldCheck,
  CreditCard,
  QrCode,
  Tag,
  CheckCircle,
  AlertCircle,
  User,
  ArrowRight,
  Phone,
  Mail,
  Lock,
  Sparkles,
} from 'lucide-react';

function CheckoutPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const scheduleId = searchParams.get('scheduleId');
  const seatNumbersParam = searchParams.get('seats') || '';
  const boardingId = Number(searchParams.get('boardingId')) || 0;
  const droppingId = Number(searchParams.get('droppingId')) || 0;

  const seatNumbers = seatNumbersParam ? seatNumbersParam.split(',').filter(Boolean) : [];

  // Schedule & details state
  const [scheduleData, setScheduleData] = useState<any>(null);
  const [loadingSchedule, setLoadingSchedule] = useState(true);

  // Contact details
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  // Passenger details array
  const [passengers, setPassengers] = useState<
    { seatNumber: string; fullName: string; age: string; gender: string }[]
  >([]);

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'credit_card' | 'debit_card' | 'counter'>('upi');
  const [simulatedUpiId, setSimulatedUpiId] = useState('traveler@okhdfcbank');
  const [simulatedCardNumber, setSimulatedCardNumber] = useState('4532 •••• •••• 8910');
  const [simulatedCardExpiry, setSimulatedCardExpiry] = useState('12/28');
  const [simulatedCvv, setSimulatedCvv] = useState('888');

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');

  // Pre-fill user data if logged in
  useEffect(() => {
    if (user) {
      setContactName(user.name);
      setContactEmail(user.email);
      setContactPhone(user.phone);
    }
  }, [user]);

  // Initialize passenger rows for each seat
  useEffect(() => {
    if (seatNumbers.length > 0) {
      setPassengers(
        seatNumbers.map((seat, idx) => ({
          seatNumber: seat,
          fullName: idx === 0 && user ? user.name : '',
          age: '',
          gender: 'Male',
        }))
      );
    }
  }, [seatNumbersParam, user]);

  // Fetch schedule and seats
  useEffect(() => {
    if (!scheduleId) return;

    fetch(`/api/schedules/${scheduleId}/seats`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setScheduleData(data);
        }
      })
      .catch((err) => console.error(err))
      .finally(() => setLoadingSchedule(false));
  }, [scheduleId]);

  // Calculate fare
  const totalBaseFare = React.useMemo(() => {
    if (!scheduleData?.seats || seatNumbers.length === 0) return 0;
    return seatNumbers.reduce((sum, seatNum) => {
      const seatObj = scheduleData.seats.find((s: any) => s.seatNumber === seatNum);
      return sum + (seatObj?.fare || scheduleData.schedule.basePrice);
    }, 0);
  }, [scheduleData, seatNumbers]);

  const discountAmount = appliedCoupon ? appliedCoupon.discount : 0;
  const finalPayable = Math.max(0, totalBaseFare - discountAmount);

  const handleApplyCoupon = async (codeToApply?: string) => {
    const code = codeToApply || couponCode;
    if (!code) return;

    setCouponLoading(true);
    setCouponError('');
    setCouponSuccess('');

    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, amount: totalBaseFare }),
      });
      const data = await res.json();

      if (!res.ok) {
        setCouponError(data.error || 'Failed to apply coupon');
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon({ code: data.code, discount: data.discountAmount });
        setCouponSuccess(data.message || 'Coupon applied successfully!');
      }
    } catch (err: any) {
      setCouponError(err.message || 'Error validating coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePassengerChange = (index: number, field: string, value: string) => {
    const updated = [...passengers];
    updated[index] = { ...updated[index], [field]: value };
    setPassengers(updated);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError('');

    // Validation
    if (!contactName || !contactEmail || !contactPhone) {
      setBookingError('Please enter primary contact name, email, and mobile number.');
      return;
    }

    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i];
      if (!p.fullName.trim() || !p.age || isNaN(Number(p.age)) || Number(p.age) <= 0) {
        setBookingError(`Please provide a valid full name and age for Passenger on Seat ${p.seatNumber}.`);
        return;
      }
    }

    setSubmitting(true);

    try {
      const payload = {
        scheduleId: Number(scheduleId),
        seatNumbers,
        boardingPointId: boardingId || undefined,
        droppingPointId: droppingId || undefined,
        contactName,
        contactEmail,
        contactPhone,
        passengers: passengers.map((p) => ({
          seatNumber: p.seatNumber,
          fullName: p.fullName,
          age: Number(p.age),
          gender: p.gender,
        })),
        paymentMethod,
        couponCode: appliedCoupon?.code,
        simulatedPaymentMeta: {
          method: paymentMethod,
          upiId: paymentMethod === 'upi' ? simulatedUpiId : undefined,
          simulatedCard: paymentMethod.includes('card') ? 'VISA •••• 8910' : undefined,
          timestamp: new Date().toISOString(),
        },
      };

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      setSubmitting(false);

      if (!res.ok) {
        setBookingError(data.error || 'Booking failed');
        return;
      }

      // Success -> Redirect to digital ticket page!
      router.push(`/ticket/${data.bookingId}?new=true`);
    } catch (err: any) {
      setSubmitting(false);
      setBookingError(err.message || 'Something went wrong processing payment');
    }
  };

  if (loadingSchedule) {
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

  if (!scheduleData || seatNumbers.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
        <Navbar />
        <div className="flex-1 max-w-lg mx-auto py-24 px-4 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-xl font-bold">No Seats Selected</h2>
          <p className="text-xs text-slate-500">
            Please search for a bus and select your preferred seats before proceeding to checkout.
          </p>
          <button
            onClick={() => router.push('/search')}
            className="px-6 py-2.5 bg-skybrand-600 text-white rounded-xl text-xs font-bold"
          >
            Go to Bus Search
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const { schedule, boardingPoints, droppingPoints } = scheduleData;
  const chosenBoarding = boardingPoints.find((b: any) => b.id === boardingId) || boardingPoints[0];
  const chosenDropping = droppingPoints.find((d: any) => d.id === droppingId) || droppingPoints[0];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col">
      <Navbar />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-black text-navy-900 dark:text-white">
            Passenger Details & Checkout
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Review your trip itinerary, enter passenger information, and complete simulated payment.
          </p>
        </div>

        {bookingError && (
          <div className="mb-6 p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-2xl text-rose-600 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{bookingError}</span>
          </div>
        )}

        <form onSubmit={handleBookingSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* LEFT COLUMN: Passenger Details & Payment Methods */}
            <div className="lg:col-span-8 space-y-6">
              {/* Trip Summary Card */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-skybrand-500/10 text-skybrand-600 flex items-center justify-center font-bold">
                      <Bus className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-navy-900 dark:text-white">
                        {schedule.bus.operator.name}
                      </h3>
                      <p className="text-xs text-slate-400 font-medium">{schedule.bus.name}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-skybrand-600 dark:text-skybrand-300 font-bold text-xs">
                      {schedule.bus.type.name}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">Departure & Boarding</span>
                    <span className="text-base font-black text-navy-900 dark:text-white block">
                      {schedule.departureTime}
                    </span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      {chosenBoarding ? chosenBoarding.location_name : schedule.route.sourceCity}
                    </span>
                  </div>

                  <div className="sm:text-center">
                    <span className="text-slate-400 block mb-1">Duration & Date</span>
                    <span className="font-bold text-slate-700 dark:text-slate-200 block">
                      {schedule.journeyDate}
                    </span>
                    <span className="text-slate-400">{schedule.route.durationHours} hrs journey</span>
                  </div>

                  <div className="sm:text-right">
                    <span className="text-slate-400 block mb-1">Arrival & Dropping</span>
                    <span className="text-base font-black text-navy-900 dark:text-white block">
                      {schedule.arrivalTime}
                    </span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      {chosenDropping ? chosenDropping.location_name : schedule.route.destinationCity}
                    </span>
                  </div>
                </div>
              </div>

              {/* Passenger Information Cards */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-base font-black text-navy-900 dark:text-white flex items-center gap-2">
                    <User className="w-5 h-5 text-skybrand-500" />
                    <span>Passenger Information ({passengers.length} Traveler{passengers.length > 1 ? 's' : ''})</span>
                  </h3>
                  <span className="text-xs font-bold text-slate-400">Seats: {seatNumbers.join(', ')}</span>
                </div>

                {passengers.map((p, idx) => (
                  <div
                    key={p.seatNumber}
                    className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-navy-900 dark:text-white flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-orangebrand-500 text-white flex items-center justify-center text-[11px] font-bold">
                          {idx + 1}
                        </span>
                        Passenger on Seat {p.seatNumber}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <div className="sm:col-span-6">
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                          Full Legal Name
                        </label>
                        <input
                          type="text"
                          required
                          value={p.fullName}
                          onChange={(e) => handlePassengerChange(idx, 'fullName', e.target.value)}
                          placeholder="As on Government ID"
                          className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-skybrand-500 dark:text-white"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                          Age (Years)
                        </label>
                        <input
                          type="number"
                          required
                          min="1"
                          max="120"
                          value={p.age}
                          onChange={(e) => handlePassengerChange(idx, 'age', e.target.value)}
                          placeholder="e.g. 28"
                          className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-skybrand-500 dark:text-white"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                          Gender
                        </label>
                        <select
                          value={p.gender}
                          onChange={(e) => handlePassengerChange(idx, 'gender', e.target.value)}
                          className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-skybrand-500 dark:text-white"
                        >
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Primary Contact Details */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-base font-black text-navy-900 dark:text-white flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <Mail className="w-5 h-5 text-indigo-500" />
                  <span>Contact Information (For Digital Ticket & SMS Updates)</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Contact Name
                    </label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-skybrand-500 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="e-ticket will be sent here"
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-skybrand-500 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-skybrand-500 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Simulated Safe Payment Gateway */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="text-base font-black text-navy-900 dark:text-white flex items-center gap-2">
                      <Lock className="w-5 h-5 text-emerald-500" />
                      <span>Simulated Payment Gateway</span>
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Safe demo mode. No real money or actual card credentials are taken.
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                    256-Bit SSL Demo
                  </span>
                </div>

                {/* Payment Option Tabs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-3 rounded-2xl border text-center transition flex flex-col items-center justify-center gap-1.5 ${
                      paymentMethod === 'upi'
                        ? 'border-skybrand-500 bg-sky-50 dark:bg-sky-950/40 text-skybrand-600 font-bold shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <QrCode className="w-5 h-5" />
                    <span className="text-xs">UPI / QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('credit_card')}
                    className={`p-3 rounded-2xl border text-center transition flex flex-col items-center justify-center gap-1.5 ${
                      paymentMethod === 'credit_card'
                        ? 'border-skybrand-500 bg-sky-50 dark:bg-sky-950/40 text-skybrand-600 font-bold shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span className="text-xs">Credit Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('debit_card')}
                    className={`p-3 rounded-2xl border text-center transition flex flex-col items-center justify-center gap-1.5 ${
                      paymentMethod === 'debit_card'
                        ? 'border-skybrand-500 bg-sky-50 dark:bg-sky-950/40 text-skybrand-600 font-bold shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span className="text-xs">Debit Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('counter')}
                    className={`p-3 rounded-2xl border text-center transition flex flex-col items-center justify-center gap-1.5 ${
                      paymentMethod === 'counter'
                        ? 'border-skybrand-500 bg-sky-50 dark:bg-sky-950/40 text-skybrand-600 font-bold shadow-sm'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="text-base">💵</span>
                    <span className="text-xs">Pay at Boarding</span>
                  </button>
                </div>

                {/* UPI Content */}
                {paymentMethod === 'upi' && (
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      {/* Simulated QR Code Graphic */}
                      <div className="w-28 h-28 bg-white p-2 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-center shrink-0">
                        <div className="w-full h-full bg-slate-900 rounded-lg p-1 flex items-center justify-center text-white">
                          <QrCode className="w-20 h-20 text-white" />
                        </div>
                      </div>
                      <div className="flex-1 space-y-2 text-center sm:text-left">
                        <span className="text-xs font-bold text-navy-900 dark:text-white block">
                          Instant UPI QR Simulation
                        </span>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Scan with Google Pay, PhonePe, Paytm, or enter simulated VPA below.
                        </p>
                        <div className="relative">
                          <input
                            type="text"
                            value={simulatedUpiId}
                            onChange={(e) => setSimulatedUpiId(e.target.value)}
                            placeholder="username@okhdfcbank"
                            className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-bold"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Card Content */}
                {(paymentMethod === 'credit_card' || paymentMethod === 'debit_card') && (
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                        Simulated Card Number
                      </label>
                      <input
                        type="text"
                        value={simulatedCardNumber}
                        onChange={(e) => setSimulatedCardNumber(e.target.value)}
                        className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-bold"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">Expiry</label>
                        <input
                          type="text"
                          value={simulatedCardExpiry}
                          onChange={(e) => setSimulatedCardExpiry(e.target.value)}
                          className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-400 mb-1">CVV</label>
                        <input
                          type="password"
                          value={simulatedCvv}
                          onChange={(e) => setSimulatedCvv(e.target.value)}
                          className="w-full px-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-bold"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'counter' && (
                  <div className="p-4 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200">
                    Your seat will be held immediately. You can pay via cash or UPI directly to the bus conductor at the boarding point.
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: Fare Breakdown & Apply Coupon */}
            <div className="lg:col-span-4 space-y-6">
              {/* Fare Breakdown Card */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 sticky top-24">
                <h3 className="text-base font-black text-navy-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
                  Fare Summary
                </h3>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span>Base Fare ({seatNumbers.length} Seat{seatNumbers.length > 1 ? 's' : ''})</span>
                    <span className="font-bold">₹{totalBaseFare}</span>
                  </div>

                  <div className="flex items-center justify-between text-slate-600 dark:text-slate-300">
                    <span>Platform Booking Fee</span>
                    <span className="text-emerald-600 font-bold">FREE (₹0)</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between text-emerald-600 font-bold">
                      <span>Coupon ({appliedCoupon?.code})</span>
                      <span>-₹{discountAmount}</span>
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Amount</span>
                      <span className="text-2xl font-black text-navy-900 dark:text-white">
                        ₹{finalPayable}
                      </span>
                    </div>
                    {discountAmount > 0 && (
                      <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-bold">
                        Saved ₹{discountAmount}
                      </span>
                    )}
                  </div>
                </div>

                {/* Apply Coupon Box */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                    Have a promo coupon?
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="e.g. FIRSTBUS"
                      className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-skybrand-500 uppercase"
                    />
                    <button
                      type="button"
                      disabled={couponLoading || !couponCode}
                      onClick={() => handleApplyCoupon()}
                      className="px-4 py-2 bg-navy-900 hover:bg-navy-800 text-white rounded-xl text-xs font-bold transition disabled:opacity-50"
                    >
                      {couponLoading ? '...' : 'Apply'}
                    </button>
                  </div>

                  {couponSuccess && (
                    <p className="text-[11px] text-emerald-600 font-bold">{couponSuccess}</p>
                  )}
                  {couponError && <p className="text-[11px] text-rose-500 font-bold">{couponError}</p>}

                  {/* Quick Clickable Coupon Chips */}
                  <div className="pt-2 flex flex-wrap gap-1.5">
                    {['FIRSTBUS', 'TRAVELINDIA', 'FESTIVE100'].map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => {
                          setCouponCode(chip);
                          handleApplyCoupon(chip);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-[10px] font-bold text-skybrand-600 hover:bg-sky-100 transition"
                      >
                        +{chip}
                      </button>
                    ))}
                  </div>
                </div>

                {/* PAY CTA BUTTON */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 bg-gradient-to-r from-orangebrand-500 via-orangebrand-600 to-amber-500 hover:from-orangebrand-600 hover:to-orangebrand-700 text-white font-black text-base rounded-2xl shadow-xl shadow-orangebrand-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4"
                >
                  {submitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Confirming Booking...</span>
                    </>
                  ) : (
                    <>
                      <span>Simulate Pay ₹{finalPayable}</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>

                <div className="pt-2 flex items-center justify-center gap-2 text-[10px] text-slate-400 text-center">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Instant digital ticket generation with QR verification</span>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm font-bold">Loading checkout...</div>}>
      <CheckoutPageContent />
    </Suspense>
  );
}

