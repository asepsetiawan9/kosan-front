'use client';

import React from 'react';
import Link from 'next/link';
import { Building2, Phone, Mail, MapPin, ShieldCheck, Heart, ExternalLink } from 'lucide-react';
import { useSiteSettings } from '@/components/public/SiteSettingsProvider';
import { resolveStorageUrl } from '@/lib/api';

export const Footer: React.FC = () => {
  const siteSettings = useSiteSettings();
  const brandName = siteSettings?.site_name || 'Anugrah Cikarang Group';
  const logoSrc = resolveStorageUrl(siteSettings?.site_logo);

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand & Description */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              {logoSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={logoSrc}
                  alt={brandName}
                  className="w-9 h-9 rounded-xl object-cover border border-slate-700"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl gradient-emerald-glow text-white flex items-center justify-center">
                  <Building2 className="w-5 h-5" />
                </div>
              )}
              <span className="text-xl font-bold text-white tracking-tight">
                {brandName}
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              {siteSettings?.footer_description ||
                siteSettings?.site_tagline ||
                'Hunian kos dan kontrakan modern dengan fasilitas lengkap, lingkungan aman, serta sistem manajemen terintegrasi digital untuk kenyamanan terbaik Anda.'}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {siteSettings?.social_tiktok && (
                <a
                  href={siteSettings.social_tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 transition"
                >
                  <span>🎵 TikTok Official</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              )}
              {siteSettings?.social_instagram && (
                <a
                  href={siteSettings.social_instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 transition"
                >
                  <span>📸 Instagram</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              )}
              {siteSettings?.social_facebook && (
                <a
                  href={siteSettings.social_facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 transition"
                >
                  <span>📘 Facebook</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              )}
              {siteSettings?.social_youtube && (
                <a
                  href={siteSettings.social_youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 transition"
                >
                  <span>▶️ YouTube</span>
                  <ExternalLink className="w-3 h-3 text-slate-400" />
                </a>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-emerald-400 pt-1 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {siteSettings?.footer_trust_text ||
                  'Penyewaan Aman & Terverifikasi Langsung oleh Pemilik'}
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Navigasi</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/properti" className="hover:text-white transition-colors">
                  Properti Kos
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Login Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Kontak & Lokasi</h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{siteSettings?.contact_address || 'Cikarang, Bekasi, Jawa Barat'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{siteSettings?.contact_phone || siteSettings?.contact_whatsapp || '-'}</span>
              </li>
              {siteSettings?.contact_email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{siteSettings.contact_email}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>{siteSettings?.footer_copyright || '© 2026 Anugrah Cikarang Group. Hak Cipta Dilindungi.'}</p>
          <div className="flex items-center gap-1">
            <span>Dirancang dengan</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>untuk standar hunian ramah & modern</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
