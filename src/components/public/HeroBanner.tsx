'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, Building2, ArrowRight } from 'lucide-react';
import { useSiteSettings } from '@/components/public/SiteSettingsProvider';
import { resolveStorageUrl } from '@/lib/api';

const STATS_GRID_COLS: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-3',
  4: 'grid-cols-4',
};

export const HeroBanner: React.FC = () => {
  const settings = useSiteSettings();

  const badge = settings?.hero_badge || 'Sistem Sewa Digital Modern & Transparan';
  const title = settings?.hero_title || 'Temukan Kos Nyaman,';
  const highlight = settings?.hero_highlight || 'Hunian Idaman Anda.';
  const subtitle =
    settings?.hero_subtitle ||
    'Hunian kos bersih, fasilitas komplit, dan lokasi strategis di berbagai cabang terbaik kami.';
  const ctaPrimary = settings?.hero_cta_primary || 'Jelajahi Pilihan Properti';
  const ctaSecondary = settings?.hero_cta_secondary || 'Fasilitas Unggulan';
  const heroImage =
    resolveStorageUrl(settings?.hero_image) ||
    'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1000&q=80';

  const stats =
    settings?.hero_stats && settings.hero_stats.length > 0
      ? settings.hero_stats
      : [
          { value: '100%', label: 'Bebas Calo / Agen' },
          { value: '24 Jam', label: 'Layanan Tanggap' },
          { value: 'Resmi', label: 'Kontrak Sewa Digital' },
        ];

  const gridColsClass = STATS_GRID_COLS[Math.min(Math.max(stats.length, 1), 4)] || 'grid-cols-3';

  const showCard = settings?.hero_card_active ?? true;
  const cardLabel = settings?.hero_card_label || 'Paling Favorit';
  const cardTitle = settings?.hero_card_title || 'Deluxe King Comfort';
  const cardDesc = settings?.hero_card_desc || 'AC • Kasur Queen • WiFi 100 Mbps';
  const cardPrice = settings?.hero_card_price || 'Rp 1,75 Jt';

  return (
    <section className="relative overflow-hidden py-16 lg:py-24 border-b border-slate-200/80 gradient-fresh-horizon">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Headlines */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 text-emerald-800 text-xs font-semibold border border-emerald-200/60 shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>{badge}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              {title} <br />
              <span className="text-teal-700">{highlight}</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              {subtitle}
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                href="/properti"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-semibold text-white gradient-emerald-glow shadow-emerald-glow hover:opacity-95 transition-all"
              >
                <Building2 className="w-4 h-4" />
                {ctaPrimary}
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="#fasilitas"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 shadow-xs transition-colors"
              >
                {ctaSecondary}
              </a>
            </div>

            {/* Quick Trust Badges */}
            <div className={`pt-4 grid ${gridColsClass} gap-4 border-t border-slate-200/60 max-w-md text-slate-600`}>
              {stats.map((st, i) => (
                <div key={i}>
                  <p className="text-xl sm:text-2xl font-black text-teal-800">{st.value}</p>
                  <p className="text-xs text-slate-500 font-medium">{st.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Hero Visual Showcase */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-slate-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroImage}
                alt="Kamar Kos Modern"
                className="w-full h-80 sm:h-96 object-cover"
              />
              {/* Glassmorphic Overlay Card */}
              {showCard && (
                <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-white/90 backdrop-blur-md border border-white/60 shadow-lg flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                      {cardLabel}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 mt-1">{cardTitle}</h4>
                    <p className="text-xs text-slate-500">{cardDesc}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-slate-400">Mulai dari</p>
                    <p className="text-sm font-extrabold text-teal-800">
                      {cardPrice}
                      <span className="text-[10px] font-normal text-slate-500">/bln</span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
