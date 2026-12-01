'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import {
  Ticket,
  Calendar,
  Clock,
  MapPin,
  Bus,
  CheckCircle,
  XCircle,
  User,
  ShieldCheck,
  ChevronRight,
  LogOut,
  AlertCircle,
  Download,
  Key,
} from 'lucide-react';

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, loading: authLoading, updateProfile, openAuthModal, logout } = useAuth();

  const tabParam = searchParams.get('tab') || 'upcoming';
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past' | 'cancelled' | 'profile'>('upcoming');

  const [upcomingTrips, setUpcomingTrips] = useState<any[]>([]);
  const [pastTrips, setPastTrips] = useState<any[]>([]);
  const [cancelledTrips, setCancelledTrips] = useState<any[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(true);

  // Profile Form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (['upcoming', 'past', 'cancelled', 'profile'].includes(tabParam)) {
      setActiveTab(tabParam as any);
    }
  }, [tabParam]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone);
    }
  }, [user]);

  const fetchBookings = async () => {
    setLoadingTrips(true);
    try {
      const res = await fetch('/api/user/bookings');
      const data = await res.json();
      if (res.ok) {
        setUpcomingTrips(data.upcoming || []);
        setPastTrips(data.past || []);
        setCancelledTrips(data.cancelled || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingTrips(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [user]);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileError('');
    setSavingProfile(true);

    const res = await updateProfile({
      name,
      phone,
      currentPassword: currentPassword || undefined,
      newPassword: newPassword || undefined,
    });

    setSavingProfile(false);
    if (res.success) {
      setProfileMsg('Profile updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
    } else {
      setProfileError(res.error || 'Failed to update profile');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col">
      <Navbar />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* User Welcome Banner */}
        <div className="bg-gradient-to-r from-navy-950 via-indigo-950 to-sky-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl mb-8 border border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-skybrand-500 to-indigo-500 text-white font-black text-2xl flex items-center justify-center shadow-lg">
                {user ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div>
                <h1 className="text-2xl font-black">{user ? user.name : 'Welcome Guest Traveler'}</h1>
                <p className="text-xs text-sky-200">{user ? user.email : 'Log in to sync all your bookings'}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-2 py-0.5 rounded-md bg-white/10 text-white font-mono text-[10px] font-bold">
                    {user ? `ROLE: ${user.role.toUpperCase()}` : 'GUEST MODE'}
                  </span>
                  <span className="text-[11px] text-slate-300">
                    {upcomingTrips.length} Upcoming Journey{upcomingTrips.length !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>
            </div>

            {!user && (
              <button
                onClick={() => openAuthModal('login')}
                className="px-6 py-2.5 bg-orangebrand-500 hover:bg-orangebrand-600 text-white font-bold rounded-xl text-xs shadow-lg"
              >
                Sign In to Your Account
              </button>
            )}
          </div>
        </div>

        {/* Dashboard Tabs & Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Sidebar Nav */}
          <div className="md:col-span-3 space-y-2">
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`w-full flex items-center justify-between p-3.5 rounded-2xl text-xs font-bold transition ${
                activeTab === 'upcoming'
                  ? 'bg-skybrand-600 text-white shadow-md shadow-skybrand-500/20'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4" />
                <span>Upcoming Trips</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px]">
                {upcomingTrips.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('past')}
              className={`w-full flex items-center justify-between p-3.5 rounded-2xl text-xs font-bold transition ${
                activeTab === 'past'
                  ? 'bg-skybrand-600 text-white shadow-md shadow-skybrand-500/20'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-4 h-4" />
                <span>Past Journeys</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-[10px]">
                {pastTrips.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('cancelled')}
              className={`w-full flex items-center justify-between p-3.5 rounded-2xl text-xs font-bold transition ${
                activeTab === 'cancelled'
                  ? 'bg-skybrand-600 text-white shadow-md shadow-skybrand-500/20'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <XCircle className="w-4 h-4" />
                <span>Cancelled Bookings</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-[10px]">
                {cancelledTrips.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center justify-between p-3.5 rounded-2xl text-xs font-bold transition ${
                activeTab === 'profile'
                  ? 'bg-skybrand-600 text-white shadow-md shadow-skybrand-500/20'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <User className="w-4 h-4" />
                <span>Profile Settings</span>
              </div>
            </button>

            {user && (
              <div className="pt-4">
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-2 p-3 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-2xl transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            )}
          </div>

          {/* Main Display Area */}
          <div className="md:col-span-9">
            {/* UPCOMING TRIPS TAB */}
            {activeTab === 'upcoming' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                  <h3 className="text-lg font-black text-navy-900 dark:text-white">Upcoming Trips</h3>
                  <Link
                    href="/#search-section"
                    className="text-xs font-bold text-skybrand-600 hover:underline"
                  >
                    + Book New Bus
                  </Link>
                </div>

                {loadingTrips ? (
                  <div className="py-12 text-center text-xs font-bold text-slate-400">Loading trips...</div>
                ) : upcomingTrips.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                    <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mx-auto">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <h4 className="text-base font-bold text-navy-900 dark:text-white">No Upcoming Trips</h4>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      You do not have any scheduled bus journeys coming up. Plan your next getaway today!
                    </p>
                    <Link
                      href="/#search-section"
                      className="inline-block px-6 py-2.5 bg-orangebrand-500 text-white rounded-xl text-xs font-bold shadow-md hover:bg-orangebrand-600 transition"
                    >
                      Book a Bus Ticket
                    </Link>
                  </div>
                ) : (
                  upcomingTrips.map((trip) => (
                    <div
                      key={trip.id}
                      className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-navy-900 dark:text-white">
                            {trip.operator_name}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-600 text-[10px] font-bold">
                            CONFIRMED
                          </span>
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-400">PNR: {trip.booking_id}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                        <div>
                          <span className="text-slate-400 block mb-1">Route & Timing</span>
                          <span className="font-bold text-base text-navy-900 dark:text-white block">
                            {trip.source_city} → {trip.destination_city}
                          </span>
                          <span className="text-slate-500">
                            Departs at {trip.departure_time} on {trip.journey_date}
                          </span>
                        </div>

                        <div>
                          <span className="text-slate-400 block mb-1">Seats Allocated</span>
                          <span className="font-mono font-bold text-skybrand-600 text-sm block">
                            {trip.seats_list}
                          </span>
                          <span className="text-slate-400">{trip.passenger_count} Passenger(s)</span>
                        </div>

                        <div className="sm:text-right flex sm:flex-col justify-between sm:justify-center items-start sm:items-end">
                          <div>
                            <span className="text-slate-400 block mb-1">Total Paid</span>
                            <span className="text-lg font-black text-navy-900 dark:text-white">
                              ₹{trip.final_amount}
                            </span>
                          </div>

                          <Link
                            href={`/ticket/${trip.booking_id}`}
                            className="mt-2 px-4 py-2 bg-navy-900 hover:bg-navy-800 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                          >
                            <span>View Ticket</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* PAST TRIPS TAB */}
            {activeTab === 'past' && (
              <div className="space-y-4">
                <h3 className="text-lg font-black text-navy-900 dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
                  Past Trips History
                </h3>

                {pastTrips.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                    <p className="text-xs text-slate-400">No completed trips found.</p>
                  </div>
                ) : (
                  pastTrips.map((trip) => (
                    <div
                      key={trip.id}
                      className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 text-xs space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-navy-900 dark:text-white">
                          {trip.source_city} → {trip.destination_city} ({trip.journey_date})
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold">
                          COMPLETED
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500">
                        <span>Operator: {trip.operator_name} (Seats: {trip.seats_list})</span>
                        <Link
                          href={`/ticket/${trip.booking_id}`}
                          className="font-bold text-skybrand-600 hover:underline"
                        >
                          Invoice & Receipt
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* CANCELLED TRIPS TAB */}
            {activeTab === 'cancelled' && (
              <div className="space-y-4">
                <h3 className="text-lg font-black text-navy-900 dark:text-white pb-2 border-b border-slate-200 dark:border-slate-800">
                  Cancelled Bookings
                </h3>

                {cancelledTrips.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                    <p className="text-xs text-slate-400">No cancelled bookings.</p>
                  </div>
                ) : (
                  cancelledTrips.map((trip) => (
                    <div
                      key={trip.id}
                      className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-rose-100 dark:border-rose-950/60 text-xs space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-navy-900 dark:text-white">
                          {trip.source_city} → {trip.destination_city} ({trip.journey_date})
                        </span>
                        <span className="px-2.5 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">
                          CANCELLED
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-500">
                        <span>Booking ID: {trip.booking_id}</span>
                        <span className="font-bold text-emerald-600">
                          Refund: ₹{trip.refund_amount || 0} Processed
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* PROFILE SETTINGS TAB */}
            {activeTab === 'profile' && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                <div>
                  <h3 className="text-lg font-black text-navy-900 dark:text-white">Profile Settings</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Update your account details and password.
                  </p>
                </div>

                {profileMsg && (
                  <div className="p-3 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200">
                    {profileMsg}
                  </div>
                )}
                {profileError && (
                  <div className="p-3 bg-rose-50 text-rose-700 text-xs font-bold rounded-xl border border-rose-200">
                    {profileError}
                  </div>
                )}

                <form onSubmit={handleProfileSubmit} className="space-y-4 max-w-lg">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-skybrand-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      disabled
                      value={user ? user.email : ''}
                      className="w-full px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-400 font-semibold cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Mobile Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-skybrand-500"
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                    <span className="text-xs font-bold text-navy-900 dark:text-white block">
                      Change Password (Optional)
                    </span>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">Current Password</label>
                      <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] text-slate-400 mb-1">New Password</label>
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-6 py-2.5 bg-navy-900 hover:bg-navy-800 text-white rounded-xl text-xs font-bold transition shadow-md"
                  >
                    {savingProfile ? 'Saving Changes...' : 'Save Profile Changes'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm font-bold">Loading dashboard...</div>}>
      <DashboardContent />
    </Suspense>
  );
}

