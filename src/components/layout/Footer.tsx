import React from 'react';
import Link from 'next/link';
import { Bus, Phone, Mail, MapPin, ShieldCheck, Heart, Clock, Award } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-navy-950 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Feature Highlights Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-12 border-b border-slate-800/80 mb-12">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-skybrand-500/10 border border-skybrand-500/20 text-skybrand-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">100% Safe & Secure</h4>
              <p className="text-xs text-slate-400">Encrypted bookings & verified operators</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-orangebrand-500/10 border border-orangebrand-500/20 text-orangebrand-400 flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">On-Time Guarantee</h4>
              <p className="text-xs text-slate-400">Punctual departures & live tracking</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-purplebrand-500/10 border border-purplebrand-500/20 text-purplebrand-400 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Best Fare Promise</h4>
              <p className="text-xs text-slate-400">Zero booking fees & daily coupons</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">24/7 Helpline</h4>
              <p className="text-xs text-slate-400">+91 1800-TRAVELLIO (Toll-Free)</p>
            </div>
          </div>
        </div>

        {/* Main Footer Links Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800/80">
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-skybrand-500 to-orangebrand-500 flex items-center justify-center text-white font-bold shadow-lg">
                <Bus className="w-5 h-5" />
              </div>
              <span className="text-2xl font-black tracking-tight text-white">TRAVELLIO</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              India's premier modern intercity bus booking platform. Connecting over 500+ daily routes across Gujarat, Maharashtra, Rajasthan, Karnataka, and Delhi NCR with luxury sleeper coaches.
            </p>
            <div className="pt-2 text-xs text-slate-400 space-y-1.5">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-skybrand-400 shrink-0" />
                <span>Travellio Towers, SG Highway, Ahmedabad, Gujarat 380054</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-orangebrand-400 shrink-0" />
                <span>support@travellio.com</span>
              </div>
            </div>
          </div>

          {/* Popular Routes */}
          <div>
            <h5 className="text-sm font-bold text-white mb-4 tracking-wider uppercase">Popular Routes</h5>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link href="/search?from=Ahmedabad&to=Mumbai" className="hover:text-skybrand-400 transition">
                  Ahmedabad → Mumbai
                </Link>
              </li>
              <li>
                <Link href="/search?from=Rajkot&to=Ahmedabad" className="hover:text-skybrand-400 transition">
                  Rajkot → Ahmedabad
                </Link>
              </li>
              <li>
                <Link href="/search?from=Surat&to=Pune" className="hover:text-skybrand-400 transition">
                  Surat → Pune
                </Link>
              </li>
              <li>
                <Link href="/search?from=Delhi&to=Jaipur" className="hover:text-skybrand-400 transition">
                  Delhi → Jaipur
                </Link>
              </li>
              <li>
                <Link href="/search?from=Hyderabad&to=Bangalore" className="hover:text-skybrand-400 transition">
                  Hyderabad → Bangalore
                </Link>
              </li>
              <li>
                <Link href="/search?from=Mumbai&to=Goa" className="hover:text-skybrand-400 transition">
                  Mumbai → Goa
                </Link>
              </li>
            </ul>
          </div>

          {/* Bus Operators */}
          <div>
            <h5 className="text-sm font-bold text-white mb-4 tracking-wider uppercase">Top Operators</h5>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <span className="hover:text-skybrand-400 transition cursor-pointer">Zingbus Diamond Club</span>
              </li>
              <li>
                <span className="hover:text-skybrand-400 transition cursor-pointer">VRL Multi-Axle Travels</span>
              </li>
              <li>
                <span className="hover:text-skybrand-400 transition cursor-pointer">IntrCity SmartBus Premium</span>
              </li>
              <li>
                <span className="hover:text-skybrand-400 transition cursor-pointer">SRS Royal Class Sleeper</span>
              </li>
              <li>
                <span className="hover:text-skybrand-400 transition cursor-pointer">Gujarat Travels Gold</span>
              </li>
            </ul>
          </div>

          {/* Useful Links */}
          <div>
            <h5 className="text-sm font-bold text-white mb-4 tracking-wider uppercase">Useful Links</h5>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <Link href="/dashboard" className="hover:text-skybrand-400 transition">
                  Print / Download Ticket
                </Link>
              </li>
              <li>
                <Link href="/#special-offers" className="hover:text-skybrand-400 transition">
                  Offers & Coupons
                </Link>
              </li>
              <li>
                <Link href="/#faq-section" className="hover:text-skybrand-400 transition">
                  FAQs & Support
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-purple-400 transition font-medium">
                  Admin Portal Login
                </Link>
              </li>
              <li>
                <span className="hover:text-skybrand-400 transition cursor-pointer">
                  Cancellation & Refund Policy
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar with payment icons & copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Travellio Bus Technologies Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] text-slate-400 font-mono">
              UPI
            </span>
            <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] text-slate-400 font-mono">
              RuPay
            </span>
            <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] text-slate-400 font-mono">
              Visa
            </span>
            <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] text-slate-400 font-mono">
              MasterCard
            </span>
            <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] text-slate-400 font-mono">
              NetBanking
            </span>
          </div>
          <div className="flex items-center gap-1 text-slate-400">
            <span>Engineered with</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            <span>for seamless travel</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

