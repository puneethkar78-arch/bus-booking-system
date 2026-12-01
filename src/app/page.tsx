'use client';

import React from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import HeroSearch from '@/components/home/HeroSearch';
import PopularRoutesSection from '@/components/home/PopularRoutesSection';
import OffersSection from '@/components/home/OffersSection';
import WhyChooseUs from '@/components/home/WhyChooseUs';
import CustomerReviews from '@/components/home/CustomerReviews';
import FaqSection from '@/components/home/FaqSection';
import AuthModal from '@/components/auth/AuthModal';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <Navbar />
      <main className="flex-1">
        <HeroSearch />
        <PopularRoutesSection />
        <OffersSection />
        <WhyChooseUs />
        <CustomerReviews />
        <FaqSection />
      </main>
      <Footer />
      <AuthModal />
    </div>
  );
}

