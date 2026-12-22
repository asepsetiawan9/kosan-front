'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, LogIn, Menu, X, ExternalLink } from 'lucide-react';
import { useSiteSettings } from '@/components/public/SiteSettingsProvider';
import { resolveStorageUrl } from '@/lib/api';

export const Navbar: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const siteSettings = useSiteSettings();
  const pathname = usePathname();

  const brandName = siteSettings?.site_name || 'Anugrah Cikarang Group';
  const brandSubtitle = siteSettings?.brand_subtitle || 'Hunian Kos Nyaman & Modern';
  const logoSrc = resolveStorageUrl(siteSettings?.site_logo);

  const navLinks = [
    { href: '/', label: 'Beranda' },
    { href: '/properti', label: 'Properti Kos' },
    { href: '/#fasilitas', label: 'Fasilitas' },
    { href: '/#aduan', label: 'Layanan Aduan' },
    { href: '/#kontak', label: 'Hubungi Kami' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full bg-white/85 backdrop-blur-md border-b border-slate-200/80 transition-all">
      {siteSettings?.announcement_active && siteSettings.announcement_banner && (
        <div className="bg-teal-800 text-white text-center text-xs font-semibold py-2 px-4">
          {siteSettings.announcement_banner}
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 group">
            {logoSrc ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={logoSrc}
                alt={brandName}
                className="w-10 h-10 rounded-xl object-cover border border-slate-200/80 shadow-xs transition-transform group-hover:scale-105"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl gradient-emerald-glow text-white shadow-emerald-glow flex items-center justify-center transition-transform group-hover:scale-105">
                <Building2 className="w-5 h-5" />
              </div>
            )}
            <div>
              <span className="text-lg font-extrabold text-slate-900 tracking-tight block leading-tight">
                {brandName}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 tracking-wide uppercase">
                {brandSubtitle}
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition-colors hover:text-teal-700 ${
                    isActive ? 'text-teal-800 font-semibold' : 'text-slate-600'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Action CTAs */}
          <div className="hidden md:flex items-center gap-2.5">
            {siteSettings?.social_tiktok && (
              <a
                href={siteSettings.social_tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 transition-colors"
              >
                <span>🎵 TikTok</span>
                <ExternalLink className="w-3 h-3 text-slate-500" />
              </a>
            )}
            <Link
              href="/properti"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100/80 border border-teal-200/80 transition-colors"
            >
              <Building2 className="w-3.5 h-3.5 text-teal-700" />
              Pilihan Properti
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 shadow-xs transition-all"
            >
              <LogIn className="w-3.5 h-3.5 text-emerald-400" />
              Portal Admin
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-6 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-teal-700"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
            {siteSettings?.social_tiktok && (
              <a
                href={siteSettings.social_tiktok}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 transition-colors"
              >
                <span>🎵 TikTok Official</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
              </a>
            )}
            <Link
              href="/properti"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200"
            >
              <Building2 className="w-4 h-4 text-teal-700" />
              Pilihan Properti
            </Link>
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-slate-900"
            >
              <LogIn className="w-4 h-4 text-emerald-400" />
              Portal Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
