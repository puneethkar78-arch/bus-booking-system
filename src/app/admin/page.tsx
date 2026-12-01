'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import {
  LayoutDashboard,
  Bus,
  MapPin,
  Calendar,
  Ticket,
  Users,
  Plus,
  Trash2,
  Search,
  DollarSign,
  TrendingUp,
  ShieldCheck,
  CheckCircle,
  XCircle,
  AlertCircle,
  Clock,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const { user, isAdmin, openAuthModal } = useAuth();
  const [activeTab, setActiveTab] = useState<'metrics' | 'buses' | 'routes' | 'schedules' | 'bookings' | 'users'>('metrics');

  // Metrics Data
  const [metricsData, setMetricsData] = useState<any>(null);
  const [loadingMetrics, setLoadingMetrics] = useState(true);

  // Buses Data
  const [buses, setBuses] = useState<any[]>([]);
  const [operators, setOperators] = useState<any[]>([]);
  const [busTypes, setBusTypes] = useState<any[]>([]);
  const [showAddBusModal, setShowAddBusModal] = useState(false);
  const [newBusName, setNewBusName] = useState('');
  const [newBusNumber, setNewBusNumber] = useState('');
  const [newOperatorId, setNewOperatorId] = useState('');
  const [newBusTypeId, setNewBusTypeId] = useState('');

  // Routes Data
  const [routes, setRoutes] = useState<any[]>([]);
  const [showAddRouteModal, setShowAddRouteModal] = useState(false);
  const [newSourceCity, setNewSourceCity] = useState('');
  const [newDestCity, setNewDestCity] = useState('');
  const [newDistance, setNewDistance] = useState('');
  const [newDuration, setNewDuration] = useState('');
  const [newIsPopular, setNewIsPopular] = useState(false);

  // Schedules Data
  const [schedules, setSchedules] = useState<any[]>([]);
  const [showAddScheduleModal, setShowAddScheduleModal] = useState(false);
  const [schedBusId, setSchedBusId] = useState('');
  const [schedRouteId, setSchedRouteId] = useState('');
  const [schedDate, setSchedDate] = useState(new Date().toISOString().split('T')[0]);
  const [schedDepTime, setSchedDepTime] = useState('21:00');
  const [schedArrTime, setSchedArrTime] = useState('06:00');
  const [schedBasePrice, setSchedBasePrice] = useState('850');
  const [schedSleeperPrice, setSchedSleeperPrice] = useState('1200');

  // Bookings Data
  const [allBookings, setAllBookings] = useState<any[]>([]);
  const [searchBookingQuery, setSearchBookingQuery] = useState('');

  // Users Data
  const [allUsers, setAllUsers] = useState<any[]>([]);

  // Action status message
  const [actionMsg, setActionMsg] = useState('');

  const loadMetrics = async () => {
    try {
      const res = await fetch('/api/admin/metrics');
      const data = await res.json();
      if (res.ok) setMetricsData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingMetrics(false);
    }
  };

  const loadBuses = async () => {
    try {
      const res = await fetch('/api/admin/buses');
      const data = await res.json();
      if (res.ok) {
        setBuses(data.buses || []);
        setOperators(data.operators || []);
        setBusTypes(data.busTypes || []);
        if (data.operators?.length) setNewOperatorId(String(data.operators[0].id));
        if (data.busTypes?.length) setNewBusTypeId(String(data.busTypes[0].id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadRoutes = async () => {
    try {
      const res = await fetch('/api/admin/routes');
      const data = await res.json();
      if (res.ok) setRoutes(data.routes || []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadSchedules = async () => {
    try {
      const res = await fetch('/api/admin/schedules');
      const data = await res.json();
      if (res.ok) {
        setSchedules(data.schedules || []);
        if (data.buses?.length) setSchedBusId(String(data.buses[0].id));
        if (data.routes?.length) setSchedRouteId(String(data.routes[0].id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadBookings = async (search = '') => {
    try {
      const res = await fetch(`/api/admin/bookings?q=${encodeURIComponent(search)}`);
      const data = await res.json();
      if (res.ok) setAllBookings(data.bookings || []);
    } catch (err) {
      console.error(err);
    }
  };

  const loadUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      if (res.ok) setAllUsers(data.users || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadMetrics();
    loadBuses();
    loadRoutes();
    loadSchedules();
    loadBookings();
    loadUsers();
  }, []);

  const handleCreateBus = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionMsg('');
    try {
      const res = await fetch('/api/admin/buses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newBusName,
          busNumber: newBusNumber,
          operatorId: Number(newOperatorId),
          busTypeId: Number(newBusTypeId),
          amenities: ['Wi-Fi', 'Charging Port', 'Blanket', 'Mineral Water', 'GPS Tracking'],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to create bus');
      } else {
        setShowAddBusModal(false);
        setNewBusName('');
        setNewBusNumber('');
        setActionMsg('Bus added successfully to fleet!');
        loadBuses();
        loadMetrics();
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteBus = async (id: number) => {
    if (!confirm('Are you sure you want to remove this bus? Associated schedules will also be affected.')) return;
    try {
      const res = await fetch(`/api/admin/buses?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        setActionMsg('Bus removed from fleet.');
        loadBuses();
        loadMetrics();
      } else {
        alert(data.error || 'Failed to delete bus');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCreateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionMsg('');
    try {
      const res = await fetch('/api/admin/routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceCity: newSourceCity,
          destinationCity: newDestCity,
          distanceKm: newDistance,
          durationHours: newDuration,
          isPopular: newIsPopular,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to create route');
      } else {
        setShowAddRouteModal(false);
        setNewSourceCity('');
        setNewDestCity('');
        setNewDistance('');
        setNewDuration('');
        setActionMsg('New intercity route added successfully!');
        loadRoutes();
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionMsg('');
    try {
      const res = await fetch('/api/admin/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          busId: schedBusId,
          routeId: schedRouteId,
          journeyDate: schedDate,
          departureTime: schedDepTime,
          arrivalTime: schedArrTime,
          basePrice: schedBasePrice,
          sleeperPrice: schedSleeperPrice || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to create schedule');
      } else {
        setShowAddScheduleModal(false);
        setActionMsg('Bus schedule published successfully!');
        loadSchedules();
        loadMetrics();
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCancelBookingAdmin = async (bookingId: string) => {
    if (!confirm(`Cancel booking ${bookingId} and process simulated refund?`)) return;
    try {
      const res = await fetch(`/api/bookings/${bookingId}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'Admin operational adjustment' }),
      });
      const data = await res.json();
      if (res.ok) {
        setActionMsg(`Booking ${bookingId} has been cancelled.`);
        loadBookings(searchBookingQuery);
        loadMetrics();
      } else {
        alert(data.error || 'Failed to cancel');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col">
      <Navbar />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-6 mb-6 border-b border-slate-200 dark:border-slate-800 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purplebrand-600 to-indigo-600 text-white flex items-center justify-center font-bold shadow-lg shadow-purplebrand-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-navy-900 dark:text-white">Admin Management Portal</h1>
                <span className="px-2 py-0.5 rounded-md bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 text-[10px] font-bold">
                  LIVE CONTROL
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Manage fleet buses, routes, schedules, seat occupancy, and revenue reports
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Logged in as:</span>
            <span className="text-xs font-bold text-navy-900 dark:text-white">
              {user?.name || 'Administrator'}
            </span>
          </div>
        </div>

        {actionMsg && (
          <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center justify-between">
            <span>{actionMsg}</span>
            <button onClick={() => setActionMsg('')} className="text-slate-400 hover:text-slate-600">
              ✕
            </button>
          </div>
        )}

        {/* Tab Navigation Navigation Bar */}
        <div className="flex flex-wrap items-center gap-2 mb-8 p-1.5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <button
            onClick={() => setActiveTab('metrics')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'metrics'
                ? 'bg-navy-900 dark:bg-skybrand-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-navy-900'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Overview & Analytics</span>
          </button>

          <button
            onClick={() => setActiveTab('buses')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'buses'
                ? 'bg-navy-900 dark:bg-skybrand-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-navy-900'
            }`}
          >
            <Bus className="w-4 h-4" />
            <span>Bus Fleet ({buses.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('routes')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'routes'
                ? 'bg-navy-900 dark:bg-skybrand-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-navy-900'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>Routes ({routes.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('schedules')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'schedules'
                ? 'bg-navy-900 dark:bg-skybrand-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-navy-900'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Schedules ({schedules.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('bookings')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'bookings'
                ? 'bg-navy-900 dark:bg-skybrand-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-navy-900'
            }`}
          >
            <Ticket className="w-4 h-4" />
            <span>All Bookings ({allBookings.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
              activeTab === 'users'
                ? 'bg-navy-900 dark:bg-skybrand-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-navy-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Users ({allUsers.length})</span>
          </button>
        </div>

        {/* TAB 1: METRICS & REVENUE OVERVIEW */}
        {activeTab === 'metrics' && metricsData && (
          <div className="space-y-8">
            {/* Top Stat Counters */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Total Revenue
                </span>
                <span className="text-2xl font-black text-navy-900 dark:text-white">
                  ₹{metricsData.metrics.totalRevenue}
                </span>
                <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> Active bookings
                </span>
              </div>

              <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Total Bookings
                </span>
                <span className="text-2xl font-black text-navy-900 dark:text-white">
                  {metricsData.metrics.totalBookings}
                </span>
                <span className="text-[10px] text-skybrand-600 font-bold">Confirmed tickets</span>
              </div>

              <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Fleet Buses
                </span>
                <span className="text-2xl font-black text-navy-900 dark:text-white">
                  {metricsData.metrics.totalBuses}
                </span>
                <span className="text-[10px] text-purplebrand-600 font-bold">Across 5 operators</span>
              </div>

              <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Registered Travelers
                </span>
                <span className="text-2xl font-black text-navy-900 dark:text-white">
                  {metricsData.metrics.totalUsers}
                </span>
                <span className="text-[10px] text-slate-400">Verified accounts</span>
              </div>

              <div className="p-5 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  Today's Bookings
                </span>
                <span className="text-2xl font-black text-orangebrand-500">
                  {metricsData.metrics.todayBookings}
                </span>
                <span className="text-[10px] text-slate-400">Current calendar day</span>
              </div>
            </div>

            {/* Popular Routes Performance Report */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-sm font-black text-navy-900 dark:text-white flex items-center justify-between">
                  <span>Top Revenue Routes</span>
                  <span className="text-[10px] text-slate-400 font-normal">Real-time demand</span>
                </h3>

                <div className="space-y-3">
                  {metricsData.popularRoutes.map((r: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-navy-900 dark:text-white block">
                          {r.source_city} → {r.destination_city}
                        </span>
                        <span className="text-slate-400 text-[11px]">{r.booking_count} Bookings</span>
                      </div>
                      <span className="text-sm font-black text-skybrand-600">₹{r.total_revenue}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Operator Breakdown */}
              <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-sm font-black text-navy-900 dark:text-white flex items-center justify-between">
                  <span>Bus Operator Performance</span>
                  <span className="text-[10px] text-slate-400 font-normal">Fleet & Ratings</span>
                </h3>

                <div className="space-y-3">
                  {metricsData.operatorStats.map((op: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-navy-900 dark:text-white block">{op.name}</span>
                        <span className="text-slate-400 text-[11px]">
                          {op.bus_count} Buses • {op.booking_count} Bookings
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-700 font-black text-xs">
                        ★ {op.rating.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Transactions Table */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-sm font-black text-navy-900 dark:text-white">Recent Transactions</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400">
                      <th className="py-2.5 font-bold">Booking ID</th>
                      <th className="py-2.5 font-bold">Customer</th>
                      <th className="py-2.5 font-bold">Route</th>
                      <th className="py-2.5 font-bold">Amount</th>
                      <th className="py-2.5 font-bold">Payment Method</th>
                      <th className="py-2.5 font-bold">Status</th>
                      <th className="py-2.5 font-bold">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold">
                    {metricsData.recentTransactions.map((tx: any) => (
                      <tr key={tx.id}>
                        <td className="py-2.5 font-mono text-skybrand-600 font-bold">{tx.booking_id}</td>
                        <td className="py-2.5">{tx.contact_name}</td>
                        <td className="py-2.5">{tx.source_city} → {tx.destination_city}</td>
                        <td className="py-2.5 font-black text-navy-900 dark:text-white">₹{tx.final_amount}</td>
                        <td className="py-2.5 uppercase font-mono text-[11px]">{tx.payment_method || 'UPI'}</td>
                        <td className="py-2.5">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              tx.booking_status === 'confirmed'
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-rose-100 text-rose-700'
                            }`}
                          >
                            {tx.booking_status.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-2.5 text-slate-400">{new Date(tx.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BUS FLEET MANAGEMENT */}
        {activeTab === 'buses' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-navy-900 dark:text-white">Fleet Buses</h3>
                <p className="text-xs text-slate-400">Manage all registered coaches and seating layouts.</p>
              </div>

              <button
                onClick={() => setShowAddBusModal(true)}
                className="px-4 py-2.5 bg-skybrand-600 hover:bg-skybrand-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Bus</span>
              </button>
            </div>

            {/* Bus Cards List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {buses.map((bus) => (
                <div
                  key={bus.id}
                  className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-skybrand-600 px-2 py-0.5 bg-sky-50 dark:bg-sky-950 rounded-lg">
                        {bus.bus_number}
                      </span>
                      <span className="text-xs font-bold text-slate-400">★ {bus.rating}</span>
                    </div>

                    <h4 className="text-base font-extrabold text-navy-900 dark:text-white">{bus.name}</h4>
                    <p className="text-xs text-slate-500 font-semibold">{bus.operator_name}</p>

                    <div className="text-xs text-slate-400 space-y-1 pt-1">
                      <p>Type: <span className="font-semibold text-slate-700 dark:text-slate-300">{bus.bus_type_name}</span></p>
                      <p>Capacity: <span className="font-semibold text-slate-700 dark:text-slate-300">{bus.total_seats} Seats ({bus.has_upper_deck ? 'Lower + Upper Deck' : 'Single Deck'})</span></p>
                      <p>Active Departures: <span className="font-semibold text-slate-700 dark:text-slate-300">{bus.total_schedules} Scheduled</span></p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
                    <button
                      onClick={() => handleDeleteBus(bus.id)}
                      className="px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: ROUTE NETWORK */}
        {activeTab === 'routes' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-navy-900 dark:text-white">Intercity Routes</h3>
                <p className="text-xs text-slate-400">Configure origin cities, destination cities, distance, and points.</p>
              </div>

              <button
                onClick={() => setShowAddRouteModal(true)}
                className="px-4 py-2.5 bg-skybrand-600 hover:bg-skybrand-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Add Route</span>
              </button>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                    <th className="py-3 font-bold">Route</th>
                    <th className="py-3 font-bold">Distance</th>
                    <th className="py-3 font-bold">Avg Duration</th>
                    <th className="py-3 font-bold">Transit Points</th>
                    <th className="py-3 font-bold">Active Schedules</th>
                    <th className="py-3 font-bold">Popular Route</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold">
                  {routes.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 text-sm font-bold text-navy-900 dark:text-white">
                        {r.source_city} <span className="text-orangebrand-500">→</span> {r.destination_city}
                      </td>
                      <td className="py-3">{r.distance_km} km</td>
                      <td className="py-3">{r.duration_hours} hrs</td>
                      <td className="py-3 text-slate-500">
                        {r.boarding_points_count} Boarding, {r.dropping_points_count} Dropping
                      </td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950 text-skybrand-600 font-bold">
                          {r.active_schedules_count} Buses
                        </span>
                      </td>
                      <td className="py-3">
                        {r.is_popular ? (
                          <span className="text-emerald-600 font-bold">Yes (Featured)</span>
                        ) : (
                          <span className="text-slate-400">Standard</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: SCHEDULE MAKER */}
        {activeTab === 'schedules' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black text-navy-900 dark:text-white">Bus Schedules & Timetable</h3>
                <p className="text-xs text-slate-400">Create departures, set prices, and monitor seat occupancy.</p>
              </div>

              <button
                onClick={() => setShowAddScheduleModal(true)}
                className="px-4 py-2.5 bg-skybrand-600 hover:bg-skybrand-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-md"
              >
                <Plus className="w-4 h-4" />
                <span>Create Schedule</span>
              </button>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                    <th className="py-3 font-bold">Date</th>
                    <th className="py-3 font-bold">Departure</th>
                    <th className="py-3 font-bold">Route</th>
                    <th className="py-3 font-bold">Bus & Operator</th>
                    <th className="py-3 font-bold">Fare (Base / Sleeper)</th>
                    <th className="py-3 font-bold">Booked Seats</th>
                    <th className="py-3 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold">
                  {schedules.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 font-mono font-bold text-navy-900 dark:text-white">{s.journey_date}</td>
                      <td className="py-3">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{s.departure_time}</span> → {s.arrival_time}
                      </td>
                      <td className="py-3 font-bold">{s.source_city} → {s.destination_city}</td>
                      <td className="py-3">
                        <span className="block text-navy-900 dark:text-white">{s.bus_name}</span>
                        <span className="text-[11px] text-slate-400">{s.operator_name}</span>
                      </td>
                      <td className="py-3">
                        <span className="font-black text-navy-900 dark:text-white">₹{s.base_price}</span>
                        {s.sleeper_price && <span className="text-slate-400 ml-1">/ ₹{s.sleeper_price}</span>}
                      </td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-bold">
                          {s.booked_seats_count} / {s.total_seats} Booked
                        </span>
                      </td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase">
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: BOOKING MANAGEMENT */}
        {activeTab === 'bookings' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-black text-navy-900 dark:text-white">All Bookings & Transactions</h3>
                <p className="text-xs text-slate-400">Search bookings, manage tickets, and initiate cancellations.</p>
              </div>

              {/* Search Bar */}
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchBookingQuery}
                  onChange={(e) => {
                    setSearchBookingQuery(e.target.value);
                    loadBookings(e.target.value);
                  }}
                  placeholder="Search PNR, name, email..."
                  className="w-full pl-9 pr-3.5 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-skybrand-500"
                />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                    <th className="py-3 font-bold">PNR</th>
                    <th className="py-3 font-bold">Customer</th>
                    <th className="py-3 font-bold">Route & Date</th>
                    <th className="py-3 font-bold">Seats</th>
                    <th className="py-3 font-bold">Amount</th>
                    <th className="py-3 font-bold">Status</th>
                    <th className="py-3 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold">
                  {allBookings.map((b) => (
                    <tr key={b.id}>
                      <td className="py-3 font-mono font-bold text-skybrand-600">
                        <Link href={`/ticket/${b.booking_id}`} className="hover:underline">
                          {b.booking_id}
                        </Link>
                      </td>
                      <td className="py-3">
                        <span className="block font-bold text-navy-900 dark:text-white">{b.contact_name}</span>
                        <span className="text-[11px] text-slate-400">{b.contact_phone}</span>
                      </td>
                      <td className="py-3">
                        <span className="block">{b.source_city} → {b.destination_city}</span>
                        <span className="text-[11px] text-slate-400">{b.journey_date} at {b.departure_time}</span>
                      </td>
                      <td className="py-3 font-mono text-skybrand-600">{b.seats}</td>
                      <td className="py-3 font-black text-navy-900 dark:text-white">₹{b.final_amount}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            b.booking_status === 'confirmed'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {b.booking_status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/ticket/${b.booking_id}`}
                            className="text-xs text-skybrand-600 hover:underline font-bold"
                          >
                            View Ticket
                          </Link>
                          {b.booking_status === 'confirmed' && (
                            <button
                              onClick={() => handleCancelBookingAdmin(b.booking_id)}
                              className="text-xs text-rose-600 hover:underline font-bold ml-2"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 6: USER MANAGEMENT */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-black text-navy-900 dark:text-white">Registered Users</h3>
              <p className="text-xs text-slate-400">View customer profiles, contact info, and booking activity.</p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                    <th className="py-3 font-bold">User Name</th>
                    <th className="py-3 font-bold">Email</th>
                    <th className="py-3 font-bold">Mobile Phone</th>
                    <th className="py-3 font-bold">Role</th>
                    <th className="py-3 font-bold">Bookings Made</th>
                    <th className="py-3 font-bold">Total Spent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-semibold">
                  {allUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 font-bold text-navy-900 dark:text-white">{u.name}</td>
                      <td className="py-3">{u.email}</td>
                      <td className="py-3 text-slate-500">{u.phone}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            u.role === 'admin'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {u.role.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 font-bold text-skybrand-600">{u.total_bookings} Bookings</td>
                      <td className="py-3 font-black text-navy-900 dark:text-white">₹{u.total_spent}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* MODAL: ADD BUS */}
        {showAddBusModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-navy-900 dark:text-white">Add New Bus to Fleet</h3>
                <button onClick={() => setShowAddBusModal(false)} className="text-slate-400">✕</button>
              </div>

              <form onSubmit={handleCreateBus} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Bus Name / Model Description
                  </label>
                  <input
                    type="text"
                    required
                    value={newBusName}
                    onChange={(e) => setNewBusName(e.target.value)}
                    placeholder="e.g. Zingbus Volvo 9600 Multi-Axle AC Sleeper"
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Registration Bus Number
                  </label>
                  <input
                    type="text"
                    required
                    value={newBusNumber}
                    onChange={(e) => setNewBusNumber(e.target.value)}
                    placeholder="e.g. GJ-01-ZB-9099"
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono uppercase font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Operator
                  </label>
                  <select
                    value={newOperatorId}
                    onChange={(e) => setNewOperatorId(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                  >
                    {operators.map((op) => (
                      <option key={op.id} value={op.id}>{op.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Seating Layout Type
                  </label>
                  <select
                    value={newBusTypeId}
                    onChange={(e) => setNewBusTypeId(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                  >
                    {busTypes.map((bt) => (
                      <option key={bt.id} value={bt.id}>
                        {bt.name} ({bt.total_seats} berths/seats)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddBusModal(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-skybrand-600 hover:bg-skybrand-700 text-white rounded-xl text-xs font-bold shadow-md"
                  >
                    Save & Generate Seats
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: ADD ROUTE */}
        {showAddRouteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-navy-900 dark:text-white">Add Intercity Route</h3>
                <button onClick={() => setShowAddRouteModal(false)} className="text-slate-400">✕</button>
              </div>

              <form onSubmit={handleCreateRoute} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Origin City
                    </label>
                    <input
                      type="text"
                      required
                      value={newSourceCity}
                      onChange={(e) => setNewSourceCity(e.target.value)}
                      placeholder="e.g. Surat"
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Destination City
                    </label>
                    <input
                      type="text"
                      required
                      value={newDestCity}
                      onChange={(e) => setNewDestCity(e.target.value)}
                      placeholder="e.g. Goa"
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Distance (km)
                    </label>
                    <input
                      type="number"
                      required
                      value={newDistance}
                      onChange={(e) => setNewDistance(e.target.value)}
                      placeholder="e.g. 620"
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Duration (hrs)
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      required
                      value={newDuration}
                      onChange={(e) => setNewDuration(e.target.value)}
                      placeholder="e.g. 11.5"
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={newIsPopular}
                    onChange={(e) => setNewIsPopular(e.target.checked)}
                    className="rounded text-skybrand-600 focus:ring-skybrand-500"
                  />
                  <span className="text-xs font-bold">Feature on Homepage Popular Routes</span>
                </label>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddRouteModal(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-skybrand-600 hover:bg-skybrand-700 text-white rounded-xl text-xs font-bold shadow-md"
                  >
                    Create Route
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL: ADD SCHEDULE */}
        {showAddScheduleModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-navy-900 dark:text-white">Create Bus Departure Schedule</h3>
                <button onClick={() => setShowAddScheduleModal(false)} className="text-slate-400">✕</button>
              </div>

              <form onSubmit={handleCreateSchedule} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Assign Bus
                  </label>
                  <select
                    value={schedBusId}
                    onChange={(e) => setSchedBusId(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                  >
                    {buses.map((b) => (
                      <option key={b.id} value={b.id}>{b.name} ({b.bus_number})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Route
                  </label>
                  <select
                    value={schedRouteId}
                    onChange={(e) => setSchedRouteId(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                  >
                    {routes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.source_city} → {r.destination_city}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Journey Date
                  </label>
                  <input
                    type="date"
                    required
                    value={schedDate}
                    onChange={(e) => setSchedDate(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Departure Time
                    </label>
                    <input
                      type="text"
                      required
                      value={schedDepTime}
                      onChange={(e) => setSchedDepTime(e.target.value)}
                      placeholder="21:00"
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Arrival Time
                    </label>
                    <input
                      type="text"
                      required
                      value={schedArrTime}
                      onChange={(e) => setSchedArrTime(e.target.value)}
                      placeholder="06:30"
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Base Fare (₹)
                    </label>
                    <input
                      type="number"
                      required
                      value={schedBasePrice}
                      onChange={(e) => setSchedBasePrice(e.target.value)}
                      placeholder="850"
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Sleeper Fare (₹)
                    </label>
                    <input
                      type="number"
                      value={schedSleeperPrice}
                      onChange={(e) => setSchedSleeperPrice(e.target.value)}
                      placeholder="1200"
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddScheduleModal(false)}
                    className="px-4 py-2 text-xs font-bold text-slate-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-skybrand-600 hover:bg-skybrand-700 text-white rounded-xl text-xs font-bold shadow-md"
                  >
                    Publish Schedule
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}

